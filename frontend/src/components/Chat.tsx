import ContactBar from './ContactBar';

import { motion, AnimatePresence } from 'motion/react';
import { useState, useLayoutEffect, useRef, useContext } from 'react';

import { useAuth } from '../context/AuthContext';
import { useErrorSuccess } from '../context/ErrorSuccessContext';
import { socket } from '../socket';
import { CurrStateContext } from '../pages/Home';

export interface message {
  _id: string;
  roomId: string;
  sender: {
    _id: string;
    username: string;
    profilePic?: { url: string | null; public_id: string | null };
  };
  text: string;
}

interface props {
  ready: boolean;
  messages: message[] | null;
}

function Chat({ ready, messages }: props) {
  const { user } = useAuth();
  const showErrorSuccess = useErrorSuccess();

  const [typing] = useState<boolean>(false);
  const [text, setText] = useState<string>('');

  const chatsContainerRef = useRef<HTMLUListElement>(null);

  const currStateContext = useContext(CurrStateContext);

  if (!user) return <div className="text-black text-4xl">Not authorized</div>;
  if (!currStateContext) return null;

  const { currContact, currGroup, group, setCurrContact, setCurrGroup } =
    currStateContext;

  const justOpened = useRef(true);

  useLayoutEffect(() => {
    justOpened.current = true;
  }, [currContact, currGroup, group]);

  useLayoutEffect(() => {
    const el = chatsContainerRef.current;
    if (!el || !messages || messages.length === 0) return;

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
        else
          showErrorSuccess(res.message ?? 'Something went wrong', 'bg-red-700');
      },
    );
  };

  function isFirstOfContact(index: number): boolean {
    if (!messages) return false;

    if (messages[index].sender._id === user?._id) return false;
    else if (index === 0) return true;

    return messages[index - 1].sender._id !== messages[index].sender._id;
  }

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
            setCurrGroup={setCurrGroup}
            currGroup={currGroup}
            group={group}
            setCurrContact={setCurrContact}
          />

          <AnimatePresence mode="popLayout">
            {!messages ? (
              <motion.div
                key="first"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="spinner m-auto -translate-y-10"
              ></motion.div>
            ) : (
              <motion.ul
                key="second"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                ref={chatsContainerRef}
                aria-label="Conversation-messages"
                className="flex-1 overflow-y-auto pb-32 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {messages.map((message, index) => (
                  <li
                    key={index}
                    className={`flex text-4xl gap-3 m-5 my-2 items-center ${message.sender._id === user._id ? 'flex-row-reverse' : ''}`}
                  >
                    {message.sender._id !== user?._id && group && (
                      <div
                        className={`${isFirstOfContact(index) ? '' : 'invisible'}`}
                      >
                        <img
                          className="size-9 rounded-full"
                          alt=""
                          src={`${message.sender.profilePic && message.sender.profilePic?.url ? message.sender.profilePic.url : 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20512%20512%22%20class%3D%22ionicon%22%20fill%3D%22white%22%3E%3Cpath%20d%3D%22M256%2048C141.31%2048%2048%20141.31%2048%20256s93.31%20208%20208%20208%20208-93.31%20208-208S370.69%2048%20256%2048m-50.22%20116.82C218.45%20151.39%20236.28%20144%20256%20144s37.39%207.44%2050.11%2020.94c12.89%2013.68%2019.16%2032.06%2017.68%2051.82C320.83%20256%20290.43%20288%20256%20288s-64.89-32-67.79-71.25c-1.47-19.92%204.79-38.36%2017.57-51.93M256%20432a175.5%20175.5%200%200%201-126-53.22%20122.9%20122.9%200%200%201%2035.14-33.44C190.63%20329%20222.89%20320%20256%20320s65.37%209%2090.83%2025.34A122.9%20122.9%200%200%201%20382%20378.78%20175.45%20175.45%200%200%201%20256%20432%22%2F%3E%3C%2Fsvg%3E'}`}
                        />
                      </div>
                    )}
                    <div className="flex flex-col max-w-[45%] gap-1">
                      {isFirstOfContact(index) && group && (
                        <span className="text-xl text-[#aaa] font-light mt-4">
                          {message.sender.username}
                        </span>
                      )}
                      <div
                        className={`text-2xl text-black rounded-xl p-2 px-4 ${message.sender._id === user._id ? 'bg-purple-500 rounded-tr-none' : 'bg-white rounded-tl-none'}`}
                      >
                        {message.text}
                      </div>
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
              </motion.ul>
            )}
          </AnimatePresence>

          <div className="flex items-center w-[80%] bg-(--gray-3) rounded-full p-5 py-4 absolute bottom-10 left-1/2 -translate-x-1/2 text-2xl text-[#eeeeee]">
            {/* <button className="flex items-center justify-center hover:cursor-pointer text-3xl relative">
              <ion-icon aria-hidden="true" name="add-outline"></ion-icon>
              <div className="absolute bg-transparent hover:bg-[rgba(255,255,355,0.12)] rounded-full w-12 h-12"></div>
            </button> */}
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
              <fieldset disabled={!ready}>
                <label htmlFor="message-input" className="sr-only">
                  Type a message
                </label>

                <input
                  id="message-input"
                  autoComplete="off"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  type="text"
                  placeholder="Type a message"
                  className="border-none outline-none w-full"
                ></input>
              </fieldset>
            </form>
            {/* <button className="flex items-center justify-center hover:cursor-pointer text-3xl relative">
              <ion-icon aria-hidden="true" name="mic-outline"></ion-icon>
              <div className="absolute bg-transparent hover:bg-[rgba(255,255,355,0.12)] rounded-full w-12 h-12"></div>
            </button> */}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default Chat;
