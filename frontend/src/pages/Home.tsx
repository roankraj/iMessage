import Group from '../components/Group';
import Friend from '../components/Friend';
import AddFriend from '../components/chatScreen/addFriend';

import { motion, AnimatePresence } from 'motion/react';
import { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { io, Socket } from 'socket.io-client';

import type { modal } from '../types';
import { useAuth } from '../context/AuthContext';

function Home() {
  const { user, setUser, loggedin } = useAuth();

  if (!user) return <div className="text-black text-4xl">Not authorized</div>;

  const [showAddPopup, setShowAddPopup] = useState<boolean>(false);
  const [contactSearch, setContactSearch] = useState<string>('');
  const [typing, setTyping] = useState<boolean>(false);
  const [text, setText] = useState<string>('');
  const [currContact, setCurrContact] = useState<number>(-1);

  const [isModal, setIsModal] = useState<boolean>(false);
  const [currModal, setCurrModal] = useState<modal>(null);

  return (
    <div className="bg-(--bg) w-full h-screen flex min-w-0 relative">
      <div className="bg-(--bg-dark) flex flex-col w-1/4 min-w-84 border-r border-(--gray-6)">
        <div className="text-6xl font-semibold py-5 pl-9 h-fit">iMessage</div>

        {user.contacts.length !== 0 && (
          <form className="bg-(--gray-1) mx-8 mt-5 mb-8 flex items-center gap-2 py-3 px-4 rounded-full text-(--gray-4)">
            <ion-icon name="search-outline" className="text-3xl"></ion-icon>
            <input
              type="text"
              placeholder="Search your contacts"
              onChange={(e) => setContactSearch(e.target.value)}
              className="text-2xl text-white flex-1 outline-none border-none"
            ></input>
          </form>
        )}
        <ul className="flex-1 flex flex-col gap-4">
          <AnimatePresence mode="popLayout">
            {user.contacts.map(
              (contact, index) =>
                contact.username.toLowerCase().startsWith(contactSearch) && (
                  <motion.li
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    key={index}
                    onClick={() => setCurrContact(index)}
                    className={`flex items-center gap-4 p-2 ml-7 mr-5 rounded-2xl hover:cursor-pointer ${index === currContact ? 'bg-[#5858a9]' : 'hover:bg-(--gray-1)'}`}
                  >
                    <ion-icon
                      name="person-circle"
                      className={`text-7xl shrink-0 white`}
                    ></ion-icon>

                    <div className="flex flex-col min-w-0">
                      <span className="text-3xl">{contact.username}</span>
                      {/* <span className="text-lg font-extralight truncate">
                        {contact.messages.findLast((m) => !m.self)?.message ??
                          ''}
                      </span> */}
                    </div>
                  </motion.li>
                ),
            )}
          </AnimatePresence>
        </ul>
        <div className="ml-9 mr-9 my-7 py-2 px-3 flex items-center gap-4 rounded-2xl bg-(--gray-2) relative">
          <button className="flex items-center justify-center">
            <ion-icon
              name="person-circle"
              className="text-6xl text-purple-500 hover:text-purple-400 hover:cursor-pointer"
            ></ion-icon>
          </button>
          <div className="flex-1 flex flex-col">
            <span className="text-2xl">{user?.username}</span>
            <span className="text-md font-light">Online</span>
          </div>
          <button
            className="flex items-center justify-center"
            onClick={() => setShowAddPopup(!showAddPopup)}
          >
            <ion-icon
              name="add-circle"
              className="text-4xl text-(--gray-5) hover:text-gray-300 hover:cursor-pointer"
            ></ion-icon>
          </button>

          <AnimatePresence>
            {showAddPopup && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="flex flex-col gap-3 absolute bottom-full right-0 text-4xl bg-(--gray-2) text-(--gray-5) p-3 mb-3 rounded-lg"
              >
                <button
                  className="hover:cursor-pointer hover:text-gray-300 flex items-center justify-center relative group"
                  onClick={() => {
                    setIsModal(true);
                    setCurrModal('group');
                    setShowAddPopup(false);
                  }}
                >
                  <span className="absolute bottom-6 left-9 px-2 py-1 whitespace-nowrap hidden group-hover:block text-sm bg-black text-white border-gray-400 rounded-full border z-20">
                    Create/ Join a group
                  </span>
                  <ion-icon name="people"></ion-icon>
                </button>
                <button
                  onClick={() => {
                    setIsModal(true);
                    setCurrModal('addFriend');
                    setShowAddPopup(false);
                  }}
                  className="hover:cursor-pointer hover:text-gray-300 flex items-center justify-center relative group"
                >
                  <ion-icon name="person-add"></ion-icon>
                  <span className="absolute bottom-6 left-9 px-2 py-1 whitespace-nowrap hidden group-hover:block text-sm bg-black text-white border-gray-400 rounded-full border z-20">
                    Add a friend
                  </span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence mode="popLayout">
        {currContact !== -1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.1 }}
            className="flex-1 relative flex flex-col min-w-0 min-h-0"
          >
            <div className="bg-(--bg-dark) border-b border-(--gray-6) flex items-center p-4 pl-7">
              <div className="flex items-center flex-1 gap-5">
                <button className={`text-5xl hover:cursor-pointer`}>
                  <ion-icon name="person-circle"></ion-icon>
                </button>
                <div className="flex flex-col justify-center">
                  <span className="text-3xl hover:underline hover:cursor-pointer">
                    {user.contacts[currContact]?.username}
                  </span>

                  {/* <motion.span
                    animate={{ opacity: typing ? 1 : 0, y: typing ? 0 : 2 }}
                    transition={{ duration: 0.3 }}
                    className="text-lg font-light"
                  >
                    Typing...
                  </motion.span> */}
                </div>
              </div>
              <div className="flex text-3xl items-center gap-8">
                <button className="flex items-center justify-center hover:cursor-pointer relative">
                  <ion-icon name="call-outline"></ion-icon>
                  <div className="absolute bg-transparent hover:bg-[rgba(255,255,355,0.15)] rounded-full w-14 h-14"></div>
                </button>
                <button className="flex items-center justify-center hover:cursor-pointer relative">
                  <ion-icon name="videocam-outline"></ion-icon>
                  <div className="absolute bg-transparent hover:bg-[rgba(255,255,355,0.15)] rounded-full w-14 h-14"></div>
                </button>
                <button className="flex items-center justify-center hover:cursor-pointer relativer">
                  <ion-icon name="ellipsis-vertical"></ion-icon>
                  <div className="absolute bg-transparent hover:bg-[rgba(255,255,355,0.15)] rounded-full w-14 h-14"></div>
                </button>
              </div>
            </div>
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
              <form className="flex-1 ml-4">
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

      <AddFriend
        currContact={currContact}
        setCurrModal={setCurrModal}
        setIsModal={setIsModal}
      />

      <AnimatePresence>
        {isModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="w-full h-full bg-black/75 backdrop-blur-sm absolute flex items-center justify-center"
          >
            <Group
              currModal={currModal}
              setCurrModal={setCurrModal}
              setIsModal={setIsModal}
            />

            <Friend
              currModal={currModal}
              setCurrModal={setCurrModal}
              setIsModal={setIsModal}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Home;
