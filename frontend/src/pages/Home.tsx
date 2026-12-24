import Group from '../components/Group';
import Friend from '../components/Friend';
import AddFriend from '../components/chatScreen/addFriend';
import Chat from '../components/Chat';

import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';

import type { modal } from '../types';
import type { RequestItem, RequestResponse } from '../components/Friend';
import { useAuth } from '../context/AuthContext';

function Home() {
  const { user } = useAuth();

  if (!user) return <div className="text-black text-4xl">Not authorized</div>;

  const [showAddPopup, setShowAddPopup] = useState<boolean>(false);

  const [contactSearch, setContactSearch] = useState<string>('');
  const [currContact, setCurrContact] = useState<number>(-1);
  const [contacts, setContacts] = useState<string[]>([]);

  const [isModal, setIsModal] = useState<boolean>(false);
  const [currModal, setCurrModal] = useState<modal>(null);

  const [pendingRequets, setPendingRequests] = useState<RequestItem[]>([]);

  useEffect(() => {
    setContacts(user.contacts.map((el) => el.username));
  }, []);

  useEffect(() => {
    fetch('http://localhost:3000/api/requests/', {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Error on fetching pending requests');

        return (await res.json()) as RequestResponse;
      })
      .then((data) => {
        setPendingRequests(data.data.map((res: RequestItem) => res));
      })
      .catch((err) => console.log(err));
  }, []);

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
            {contacts.map(
              (contact, index) =>
                contact.toLowerCase().startsWith(contactSearch) && (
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
                      <span className="text-3xl">{contact}</span>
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
            className="flex items-center justify-center relative"
            onClick={() => setShowAddPopup(!showAddPopup)}
          >
            <ion-icon
              name="add-circle"
              className="text-4xl text-(--gray-5) hover:text-gray-300 hover:cursor-pointer"
            ></ion-icon>
            {pendingRequets.filter(
              (pendingRequet: RequestItem) =>
                pendingRequet.receiver.username === user.username,
            ).length !== 0 && (
              <span className="absolute bg-[#DA192A] rounded-full w-7 h-7 flex items-center justify-center -top-2 -right-3">
                {
                  pendingRequets.filter(
                    (pendingRequet: RequestItem) =>
                      pendingRequet.receiver.username === user.username,
                  ).length
                }
              </span>
            )}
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
                  {pendingRequets.filter(
                    (pendingRequet: RequestItem) =>
                      pendingRequet.receiver.username === user.username,
                  ).length !== 0 && (
                    <span className="absolute bg-[#DA192A] rounded-full text-lg text-white w-7 h-7 flex items-center justify-center -top-2 -right-5">
                      {
                        pendingRequets.filter(
                          (pendingRequet: RequestItem) =>
                            pendingRequet.receiver.username === user.username,
                        ).length
                      }
                    </span>
                  )}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <Chat currContact={currContact} />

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
              setContacts={setContacts}
              setPendingRequests={setPendingRequests}
              pendingRequets={pendingRequets}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Home;
