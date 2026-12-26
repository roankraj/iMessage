import ContactBar from './ContactBar';

import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect, useLayoutEffect, useRef } from 'react';

import { useAuth } from '../context/AuthContext';
import { socket } from '../socket';

interface props {
  currContact: number;
  currGroup: number;
  group: boolean;
}

interface message {
  _id: string;
  sender: string;
  text: string;
}

function Chat({ currContact, currGroup, group }: props) {
  const { user } = useAuth();

  if (!user) return <div className="text-black text-4xl">Not authorized</div>;

  const [typing, setTyping] = useState<boolean>(false);
  const [text, setText] = useState<string>('');

  const [messages, setMessages] = useState<message[]>([]);
  const chatsContainerRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    socket.connect();

    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    if ((!group && currContact === -1) || (group && currGroup === -1)) return;

    const id = group
      ? user.groups[currGroup]._id
      : user.contacts[currContact]._id;

    const joinRoom = () => {
      socket.emit(
        'join-room',
        { id, group },
        (res: { status: string; message: string }) => {
          console.log(res);
        },
      );
    };

    if (socket.connected) joinRoom();

    socket.on('connect', joinRoom);

    return () => {
      socket.off('connect', joinRoom);

      socket.emit('leave-room', { id, group });
    };
  }, [currContact, currGroup, group, user]);

  useEffect(() => {
    socket.on('receive-message', (data) =>
      setMessages((prev) => [...prev, data]),
    );

    return () => {
      socket.off('receive-message');
    };
  }, []);

  useEffect(() => {
    if ((!group && currContact === -1) || (group && currGroup === -1)) return;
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
        if (!res.ok) throw new Error('failed to get the messages');

        const data = await res.json();

        if (data.status !== 'success')
          throw new Error('failed to get the messages');

        setMessages(data.data.messages);
      })
      .catch((err) => console.log(err));
  }, [currContact, currGroup, group]);

  const justOpened = useRef(true);

  useLayoutEffect(() => {
    justOpened.current = true;
  }, [currContact, currGroup, group]);

  useLayoutEffect(() => {
    const el = chatsContainerRef.current;
    if (!el || messages.length === 0) return;

    el.scrollTo({
      top: el.scrollHeight,
      behavior: justOpened.current ? 'instant' : 'smooth',
    });

    justOpened.current = false;
  }, [messages]);

  const handleSendText = (id: string) => {
    const data = { id, group, message: text };

    socket.emit(
      'send-message',
      data,
      (res: { status: string; message: string }) => {
        if (res.status === 'success') setText('');
        else console.log(res.message);
      },
    );
  };

  return (
    <AnimatePresence mode="popLayout">
      {(group ? currGroup !== -1 : currContact !== -1) && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.1 }}
          className="flex-1 relative flex flex-col min-w-0 min-h-0"
        >
          <ContactBar
            currContact={currContact}
            currGroup={currGroup}
            group={group}
          />
          <ul
            ref={chatsContainerRef}
            className="flex-1 overflow-y-auto pb-32 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent"
          >
            {messages.map((message, index) => (
              <li
                key={index}
                className={`flex gap-3 m-5 my-4 ${message.sender === user._id ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`text-2xl text-black rounded-xl p-2 px-4 max-w-[45%] ${message.sender === user._id ? 'bg-purple-500 rounded-tr-none' : 'bg-white rounded-tl-none'}`}
                >
                  {message.text}
                </div>
              </li>
            ))}
            {typing && (
              <li className="flex mx-6 my-2">
                <div className="p-2 px-4 bg-transparent">
                  <div className="loader"></div>
                </div>
              </li>
            )}
          </ul>
          <div className="flex items-center w-[80%] bg-(--gray-3) rounded-full p-5 py-4 absolute bottom-10 left-1/2 -translate-x-1/2 text-2xl text-[#eeeeee]">
            <button className="flex items-center justify-center hover:cursor-pointer text-3xl relative">
              <ion-icon name="add-outline"></ion-icon>
              <div className="absolute bg-transparent hover:bg-[rgba(255,255,355,0.12)] rounded-full w-12 h-12"></div>
            </button>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendText(
                  group
                    ? user.groups[currGroup]._id
                    : user.contacts[currContact]._id,
                );
              }}
              className="flex-1 ml-4"
            >
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                type="text"
                placeholder="Type a message"
                className="border-none outline-none w-full"
              ></input>
            </form>
            <button className="flex items-center justify-center hover:cursor-pointer text-3xl relative">
              <ion-icon name="mic-outline"></ion-icon>
              <div className="absolute bg-transparent hover:bg-[rgba(255,255,355,0.12)] rounded-full w-12 h-12"></div>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default Chat;
