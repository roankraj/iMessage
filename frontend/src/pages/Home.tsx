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
import { API_URL } from '../config';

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
  const [messages, setMessages] = useState<message[] | null>(null);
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

    const openGroupId = user.groups[currGroup]?._id;
    const openContactId = user.contacts[currContact]?._id;
    const openRoom = group
      ? openGroupId
      : openContactId && [openContactId, user._id].sort().join('_');

    socket.on('receive-message', (data) => {
      if (data.roomId === openRoom) {
        setMessages((prev) => {
          if (!prev) return prev;

          return [...prev, data];
        });
      } else if (data.sender._id !== user._id) {
        setUnread((prev) =>
          new Map(prev).set(data.roomId, (prev.get(data.roomId) ?? 0) + 1),
        );
      }
    });

    return () => {
      socket.off('receive-message');
    };
  }, [user, group, currContact, currGroup]);

  useEffect(() => {
    if ((!group && currContact === -1) || (group && currGroup === -1) || !user)
      return;
    setMessages(null);
    let stale = false;

    // const fetchData = async () => {
    //   await new Promise((resolve) => setTimeout(resolve, 3000));

    fetch(
      `${API_URL}/api/messages/${group ? user.groups[currGroup]._id : user.contacts[currContact]._id}?type=${group ? 'group' : 'direct'}`,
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

        if (!stale) setMessages(data.data.messages);
      })
      .catch(() => showErrorSuccess('Cannot reach the server', 'bg-red-700'));
    // };

    // fetchData();

    return () => {
      stale = true;
    };
  }, [currContact, currGroup, group]);

  useEffect(() => {
    fetch(`${API_URL}/api/requests/`, {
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
