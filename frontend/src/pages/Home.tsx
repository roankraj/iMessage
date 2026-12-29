import Group from '../components/Group';
import Friend from '../components/Friend';
import AddFriend from '../components/chatScreen/addFriend';
import Chat from '../components/Chat';
import NoSelected from '../components/chatScreen/noSelected';
import AddGroup from '../components/chatScreen/addGroup';
import Sidebar from '../components/Sidebar';

import { useState, useEffect, createContext } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { Dispatch, SetStateAction } from 'react';
import type { modal } from '../types';
import type { RequestItem, RequestResponse } from '../components/Friend';
import type { message } from '../components/Chat';

import { useAuth } from '../context/AuthContext';
import { useErrorSuccess } from '../context/ErrorSuccessContext';
import { socket } from '../socket';

interface CurrStateContextType {
  group: boolean;
  setGroup: Dispatch<SetStateAction<boolean>>;
  currContact: number;
  setCurrContact: Dispatch<SetStateAction<number>>;
  currGroup: number;
  setCurrGroup: Dispatch<SetStateAction<number>>;
  isModal: boolean;
  setIsModal: Dispatch<SetStateAction<boolean>>;
  currModal: modal;
  setCurrModal: Dispatch<SetStateAction<modal>>;
}

export const CurrStateContext = createContext<CurrStateContextType | null>(
  null,
);
export const ModalStateContext = createContext(null);

function Home() {
  const { user } = useAuth();

  const [group, setGroup] = useState<boolean>(false);
  const [currGroup, setCurrGroup] = useState<number>(-1);
  const [currContact, setCurrContact] = useState<number>(-1);

  const [isModal, setIsModal] = useState<boolean>(false);
  const [currModal, setCurrModal] = useState<modal>(null);

  const [pendingRequets, setPendingRequests] = useState<RequestItem[]>([]);
  const [messages, setMessages] = useState<message[]>([]);
  const [unread, setUnread] = useState<Map<string, number>>(new Map());
  const showErrorSuccess = useErrorSuccess();

  const [ready, setReady] = useState<boolean>(false);

  useEffect(() => {
    socket.on('ready', () => setReady(true));
    socket.on('disconnect', () => setReady(false));
    socket.connect();

    return () => {
      socket.off('ready');
      socket.off('disconnect');
      socket.disconnect();

      setReady(false);
    };
  }, []);

  useEffect(() => {
    if (!user) return;

    socket.on('receive-message', (data) => {
      setMessages((prev) => [...prev, data]);

      if (
        !(
          data.sender.username === user.username ||
          (currGroup !== -1 && user.groups[currGroup]._id === data.roomId) ||
          (currContact !== -1 &&
            [user.contacts[currContact]._id, user._id].sort().join('_') ===
              data.roomId)
        )
      ) {
        setUnread((prev) => {
          const updated = new Map(prev);
          const p: number = updated.get(data.roomId) ?? 0;

          updated.set(data.roomId, p + 1);
          return updated;
        });
      }
    });

    return () => {
      socket.off('receive-message');
    };
  }, [user, group, currContact, currGroup]);

  useEffect(() => {
    if ((!group && currContact === -1) || (group && currGroup === -1) || !user)
      return;
    setMessages([]);

    fetch(
      `http://localhost:3000/api/messages/${group ? user.groups[currGroup]._id : user.contacts[currContact]._id}?type=${group ? 'group' : 'direct'}`,
      {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      },
    )
      .then(async (res) => {
        const data = await res.json();

        if (!res.ok) {
          showErrorSuccess(
            data.message || 'Something went wrong',
            'bg-red-700',
          );
          return;
        }

        setMessages(data.data.messages);
      })
      .catch(() => showErrorSuccess('Cannot reach the server', 'bg-red-700'));
  }, [currContact, currGroup, group]);

  useEffect(() => {
    fetch('http://localhost:3000/api/requests/', {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    })
      .then(async (res) => {
        const data = await res.json();

        if (!res.ok) {
          showErrorSuccess(
            data.message || 'Something went wrong',
            'bg-red-700',
          );
          return null;
        }

        return data as RequestResponse;
      })
      .then((data) => {
        if (!data) return;
        setPendingRequests(data.data.map((res: RequestItem) => res));
      })
      .catch(() => showErrorSuccess('Cannot reach the server', 'bg-red-700'));
  }, []);

  if (!user) return <div className="text-black text-4xl">Not authorized</div>;

  return (
    <div className="bg-(--bg) w-full h-screen flex min-w-0 relative">
      <CurrStateContext.Provider
        value={{
          group,
          setGroup,
          currContact,
          setCurrGroup,
          currGroup,
          setCurrContact,
          isModal,
          setIsModal,
          currModal,
          setCurrModal,
        }}
      >
        <Sidebar
          unread={unread}
          setUnread={setUnread}
          pendingRequets={pendingRequets}
        />

        <Chat ready={ready} messages={messages} />

        <NoSelected />
        <AddFriend />
        <AddGroup />

        <AnimatePresence>
          {isModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="w-full h-full bg-black/75 backdrop-blur-sm absolute flex items-center justify-center"
            >
              <Group />
              <Friend
                setPendingRequests={setPendingRequests}
                pendingRequets={pendingRequets}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </CurrStateContext.Provider>
    </div>
  );
}

export default Home;
