import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { modal } from '../types';

import type { RequestItem } from '../components/Friend';
import { useAuth } from '../context/AuthContext';

interface props {
  contacts: string[];
  currContact: number;
  currGroup: number;
  setCurrGroup: Dispatch<SetStateAction<number>>;
  setCurrContact: Dispatch<SetStateAction<number>>;
  setIsModal: Dispatch<SetStateAction<boolean>>;
  setCurrModal: Dispatch<SetStateAction<modal>>;
  pendingRequets: RequestItem[];
  group: boolean;
  setGroup: Dispatch<SetStateAction<boolean>>;
}

function Sidebar({
  currGroup,
  setCurrGroup,
  contacts,
  setCurrContact,
  currContact,
  setIsModal,
  setCurrModal,
  pendingRequets,
  group,
  setGroup,
}: props) {
  const { user } = useAuth();
  if (!user) return <div className="text-black text-4xl">Not authorized</div>;

  const [showAddPopup, setShowAddPopup] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');

  return (
    <div className="bg-(--bg-dark) flex flex-col w-1/4 min-w-84 border-r border-(--gray-6)">
      <div className="text-6xl font-semibold py-5 pl-9 h-fit">iMessage</div>

      <div className="flex pl-9 items-center text-xl mb-2 mt-1">
        <button
          onClick={() => setGroup(!group)}
          className={` p-4 py-2 rounded-full hover:cursor-pointer hover:brightness-125 ${group ? 'bg-[rgba(97,40,196,0.9)] text-white' : 'bg-[#1f1f1f] text-[#cecece] '}`}
        >
          Groups
        </button>
      </div>

      {((!group && user.contacts.length !== 0) ||
        (group && user.groups.length !== 0)) && (
        <form className="bg-(--gray-1) mx-8 mt-5 mb-8 flex items-center gap-2 py-3 px-4 rounded-full text-(--gray-4)">
          <ion-icon name="search-outline" className="text-3xl"></ion-icon>
          <input
            type="text"
            value={search}
            placeholder={`Search your ${group ? 'groups' : 'contacts'}`}
            onChange={(e) => setSearch(e.target.value)}
            className="text-2xl text-white flex-1 outline-none border-none"
          ></input>
        </form>
      )}

      {!group && (
        <ul className="flex-1 flex flex-col gap-4">
          <AnimatePresence mode="popLayout">
            {contacts.map(
              (contact, index) =>
                contact.toLowerCase().startsWith(search.toLowerCase()) && (
                  <motion.li
                    initial={{ opacity: 1, y: 0 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    key={index}
                    onClick={() =>
                      setCurrContact(currContact === index ? -1 : index)
                    }
                    className={`flex items-center gap-4 p-2 ml-7 mr-5 rounded-2xl hover:cursor-pointer ${index === currContact ? 'bg-[rgba(97,40,196,0.8)]' : 'hover:bg-(--gray-1)'}`}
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
      )}

      {group && (
        <ul className="flex-1 flex flex-col gap-4">
          <AnimatePresence mode="popLayout">
            {user.groups.map(
              (group, index) =>
                group.name.toLowerCase().startsWith(search.toLowerCase()) && (
                  <motion.li
                    initial={{ opacity: 1, y: 0 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    key={index}
                    onClick={() =>
                      setCurrGroup(currGroup === index ? -1 : index)
                    }
                    className={`flex items-center gap-4 p-2 ml-7 mr-5 rounded-2xl hover:cursor-pointer ${index === currGroup ? 'bg-[rgba(97,40,196,0.8)]' : 'hover:bg-(--gray-1)'}`}
                  >
                    <ion-icon
                      name="person-circle"
                      className={`text-7xl shrink-0 white`}
                    ></ion-icon>

                    <div className="flex flex-col min-w-0">
                      <span className="text-3xl">{group.name}</span>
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
      )}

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
  );
}

export default Sidebar;
