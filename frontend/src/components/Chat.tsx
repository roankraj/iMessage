import ContactBar from './ContactBar';

import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';

import { useAuth } from '../context/AuthContext';
import { socket } from '../socket';

interface props {
  currContact: number;
}

function Chat({ currContact }: props) {
  const { user } = useAuth();

  if (!user) return <div className="text-black text-4xl">Not authorized</div>;

  const [typing, setTyping] = useState<boolean>(false);
  const [text, setText] = useState<string>('');

  useEffect(() => {
    socket.connect();

    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (currContact === -1 || !socket.connected) return;

    socket.emit('join-room', user.contacts[currContact]._id);

    return () => {
      socket.emit('leave-room', user.contacts[currContact]._id);
    };
  }, [currContact]);

  useEffect(() => {
    socket.on('receive-message', (data) => console.log(data));

    return () => {
      socket.off('receive-message');
    };
  }, []);

  const handleSendText = (contactId: string) => {
    const data = { contactId, message: text };

    socket.emit('send-message', data);

    setText('');
  };

  return (
    <AnimatePresence mode="popLayout">
      {currContact !== -1 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.1 }}
          className="flex-1 relative flex flex-col min-w-0 min-h-0"
        >
          <ContactBar currContact={currContact} />
          <ul className="flex-1 overflow-y-auto pb-32 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent">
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
                handleSendText(user.contacts[currContact]._id);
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
