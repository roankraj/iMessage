import Group from '../components/Group';
import Friend from '../components/Friend';
import AddFriend from '../components/chatScreen/addFriend';
import Chat from '../components/Chat';
import NoSelected from '../components/chatScreen/noSelected';
import AddGroup from '../components/chatScreen/addGroup';

import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';

import type { modal } from '../types';
import type { RequestItem, RequestResponse } from '../components/Friend';
import { useAuth } from '../context/AuthContext';
import { useErrorSuccess } from '../context/ErrorSuccessContext';
import Sidebar from '../components/Sidebar';

function Home() {
  const { user } = useAuth();

  const [group, setGroup] = useState<boolean>(false);

  const [currContact, setCurrContact] = useState<number>(-1);
  const [currGroup, setCurrGroup] = useState<number>(-1);

  const [contacts, setContacts] = useState<string[]>([]);

  const [isModal, setIsModal] = useState<boolean>(false);
  const [currModal, setCurrModal] = useState<modal>(null);

  const [pendingRequets, setPendingRequests] = useState<RequestItem[]>([]);

  const showErrorSuccess = useErrorSuccess();

  if (!user) return <div className="text-black text-4xl">Not authorized</div>;

  useEffect(() => {
    setContacts(user.contacts.map((el) => el.username));
  }, []);

  useEffect(() => {
    fetch('http://localhost:3000/api/requests/', {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    })
      .then(async (res) => {
        const data = await res.json();

        if (!res.ok) {
          showErrorSuccess(data.message || 'Something went wrong', 'bg-red-700');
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

  return (
    <div className="bg-(--bg) w-full h-screen flex min-w-0 relative">
      <Sidebar
        contacts={contacts}
        currContact={currContact}
        setCurrContact={setCurrContact}
        setIsModal={setIsModal}
        setCurrModal={setCurrModal}
        pendingRequets={pendingRequets}
        currGroup={currGroup}
        setCurrGroup={setCurrGroup}
        group={group}
        setGroup={setGroup}
      />

      <Chat currContact={currContact} currGroup={currGroup} group={group} />

      <NoSelected
        currContact={currContact}
        currGroup={currGroup}
        group={group}
      />

      <AddFriend
        group={group}
        setCurrModal={setCurrModal}
        setIsModal={setIsModal}
      />

      <AddGroup
        group={group}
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
