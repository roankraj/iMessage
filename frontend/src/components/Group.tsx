import { motion, AnimatePresence } from 'motion/react';
import { useState, useContext } from 'react';

import { socket } from '../socket';
import { useAuth } from '../context/AuthContext';
import { CurrStateContext } from '../pages/Home';
import { useErrorSuccess } from '../context/ErrorSuccessContext';
import { API_URL } from '../config';

function Group() {
  const [groupName, setGroupName] = useState<string>('');
  const [groupId, setGroupId] = useState<string>('');
  const [processing, setProcessing] = useState<boolean>(false);

  const { setUser } = useAuth();
  const currStateContext = useContext(CurrStateContext);
  const showErrorSuccess = useErrorSuccess();

  if (!currStateContext) return null;

  const { setGroup, currModal, setCurrModal, setIsModal } = currStateContext;

  const handleCreatePermaGroup = (name: string) => {
    setProcessing(true);
    const payload = { name };

    fetch(`${API_URL}/api/groups/`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json().catch(() => null);

          showErrorSuccess(
            data?.message || 'Something went wrong',
            'bg-red-700',
          );
          return;
        }

        const data = await res.json();

        socket.emit(
          'join-room',
          { id: data.data.group._id, group: true },
          (_res: { status: string; message: string }) => {},
        );

        setUser((prev) => {
          if (!prev) return prev;

          return {
            ...prev,
            groups: [
              ...prev.groups,
              { _id: data.data.group._id, name: data.data.group.name },
            ],
          };
        });

        setGroupName('');

        setIsModal(false);
        setCurrModal(null);
        setGroup(true);
      })
      .catch(() => showErrorSuccess('Cannot reach the server', 'bg-red-700'))
      .finally(() => setProcessing(false));
  };

  const handleJoinGroup = (id: string) => {
    setProcessing(true);

    fetch(`${API_URL}/api/groups/join/${id}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    })
      .then(async (res) => {
        const data = await res.json();

        if (!res.ok) {
          showErrorSuccess(
            data?.message || 'Something went wrong',
            'bg-red-700',
          );
          return;
        }

        if (data) {
          setUser((prev) => {
            if (!prev) return prev;
            return { ...prev, groups: [...prev.groups, data.data.group] };
          });
        }

        socket.emit(
          'join-room',
          { id, group: true },
          (_res: { status: string; message: string }) => {},
        );

        setGroupId('');

        setCurrModal(null);
        setIsModal(false);
        setGroup(true);
      })
      .catch(() => {
        showErrorSuccess('Something went wrong', 'bg-red-700');
      })
      .finally(() => setProcessing(false));
  };

  return (
    <>
      <AnimatePresence mode="popLayout">
        {currModal === 'group' && (
          <motion.dialog
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-(--bg) border border-(--gray-2) p-15 pb-11 rounded-3xl w-[35%] relative"
          >
            <button
              onClick={() => {
                setIsModal(false);
                setCurrModal(null);
              }}
              className="text-5xl absolute top-1 right-2 rotate-45 hover:cursor-pointer text-[#999999]"
            >
              <ion-icon aria-hidden="true" name="add-outline"></ion-icon>
            </button>
            <div className="flex flex-col gap-8">
              <button
                onClick={() => {
                  setCurrModal('joinGroup');
                }}
                className="flex items-center gap-10 text-left bg-[#222222] p-10 py-6 pl-7 rounded-2xl hover:cursor-pointer hover:bg-[rgb(80,80,163,0.4)] border-2 border-transparent hover:border-[#42429C]"
              >
                <ion-icon
                  name="enter-outline"
                  className="text-8xl text-[#777777]"
                ></ion-icon>
                <div className="flex flex-col gap-2">
                  <span className="text-4xl">Join Group</span>
                  <span className="text-lg">Join a group with code</span>
                </div>
              </button>
              <button
                onClick={() => {
                  setCurrModal('createGroup');
                }}
                className="flex items-center gap-6 text-left bg-[#222222] p-10 py-6 rounded-2xl hover:cursor-pointer hover:bg-[rgb(80,80,163,0.4)] border-2 border-transparent hover:border-[#42429C]"
              >
                <ion-icon
                  name="create-outline"
                  className="text-8xl text-[#777777]"
                ></ion-icon>
                <div className="flex flex-col gap-2">
                  <span className="text-4xl">Create Group</span>
                  <span className="text-lg">
                    Create a permanent or temporary group
                  </span>
                </div>
              </button>
            </div>
          </motion.dialog>
        )}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {currModal === 'createGroup' && (
          <motion.dialog
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-(--bg) border border-(--gray-2) rounded-2xll p-15 pb-11 rounded-3xl w-[35%] relative"
          >
            <button
              onClick={() => {
                setIsModal(false);
                setCurrModal(null);
              }}
              className="text-5xl absolute top-1 right-2 rotate-45 hover:cursor-pointer text-[#999999]"
            >
              <ion-icon aria-hidden="true" name="add-outline"></ion-icon>
            </button>
            <div className="flex flex-col gap-8">
              <button
                onClick={() => {
                  setCurrModal('createPermaGroup');
                }}
                className="flex items-center gap-6 text-left bg-[#222222] p-10 py-6 rounded-2xl hover:cursor-pointer hover:bg-[rgb(80,80,163,0.4)] border-2 border-transparent hover:border-[#42429C]"
              >
                <ion-icon
                  name="people-circle-outline"
                  className="text-8xl text-[#777777]"
                ></ion-icon>
                <div className="flex flex-col gap-2">
                  <span className="text-4xl">Permanent Group</span>
                  <span className="text-lg">
                    A normal group to chat with people
                  </span>
                </div>
              </button>
              <button
                onClick={() => {
                  setCurrModal('createTempGroup');
                }}
                className="flex items-center gap-6 text-left bg-[#222222] p-10 py-6 rounded-2xl hover:cursor-pointer hover:bg-[rgb(80,80,163,0.4)] border-2 border-transparent hover:border-[#42429C]"
              >
                <ion-icon
                  name="time-outline"
                  className="text-8xl text-[#777777]"
                ></ion-icon>
                <div className="flex flex-col gap-2">
                  <span className="text-4xl">Temporary Group</span>
                  <span className="text-lg">
                    Will be deleted after everyone disconnects
                  </span>
                </div>
              </button>
            </div>
          </motion.dialog>
        )}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {currModal === 'createPermaGroup' && (
          <motion.dialog
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-(--bg) border border-(--gray-2) rounded-2xll pl-15 pt-14 py-11 pr-10 rounded-3xl w-[35%] flex flex-col gap-12 relative"
          >
            <button
              onClick={() => {
                setIsModal(false);
                setCurrModal(null);
              }}
              className="text-5xl absolute top-1 right-1 hover:cursor-pointer text-[#999999]"
            >
              <ion-icon
                name="add-outline"
                style={{ rotate: '-45deg' }}
              ></ion-icon>
            </button>
            <div className="flex gap-8 items-center">
              <div className="text-6xl bg-[#3030E2] p-3 flex items-center justify-center rounded-3xl text-[#00061B]">
                <ion-icon aria-hidden="true" name="people"></ion-icon>
              </div>
              <div className="flex flex-col gap-1">
                <h1 className="text-4xl">Create a group</h1>
                <h2 className="text-2xl font-light text-[#CCCCCC]">
                  Give your group a name
                </h2>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <span className="font-light text-[#EEEEEE] text-2xl">
                Group name
              </span>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleCreatePermaGroup(groupName);
                }}
              >
                <fieldset
                  disabled={processing}
                  className="flex items-center text-3xl gap-5"
                >
                  <input
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    className="border-none outline-none bg-[#333333] rounded-2xl p-3 px-4 flex-1"
                  ></input>
                  <button
                    type="submit"
                    className="size-15 shrink-0 flex items-center justify-center rounded-full bg-[#3030E2] text-white text-5xl [--ionicon-stroke-width:44px] hover:cursor-pointer hover:brightness-125"
                  >
                    <ion-icon
                      name="add-outline"
                      style={{ translate: '0.5px 0' }}
                    ></ion-icon>
                  </button>
                </fieldset>
              </form>
            </div>
          </motion.dialog>
        )}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {currModal === 'createTempGroup' && (
          <motion.dialog
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-(--bg) border border-(--gray-2) rounded-2xll p-15 pt-12 py-11 rounded-3xl w-[35%] flex flex-col gap-6"
          >
            <span className="text-3xl">
              Please enter the safe code of the group
            </span>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="text-3xl flex flex-col gap-6"
            >
              <input
                placeholder="Group Code"
                className="border border-(--gray-3) w-full p-5 py-4 rounded-xl"
              ></input>
              <div className="ml-auto flex items-center text-2xl gap-4">
                <button
                  onClick={() => {
                    setIsModal(false);
                    setCurrModal(null);
                  }}
                  type="button"
                  className="bg-[#222222] p-2 px-5 rounded-lg hover:cursor-pointer hover:bg-[#1e1e1e]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#3030E2] p-2 px-5 rounded-lg hover:cursor-pointer hover:bg-[#2323a5]"
                >
                  Next
                </button>
              </div>
            </form>
          </motion.dialog>
        )}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {currModal === 'joinGroup' && (
          <motion.dialog
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-(--bg) border border-(--gray-2) rounded-2xll pl-15 pt-14 py-11 pr-10 rounded-3xl w-[35%] flex flex-col gap-12 relative"
          >
            <button
              onClick={() => {
                setIsModal(false);
                setCurrModal(null);
              }}
              className="text-5xl absolute top-1 right-1 hover:cursor-pointer text-[#999999]"
            >
              <ion-icon
                name="add-outline"
                style={{ rotate: '-45deg' }}
              ></ion-icon>
            </button>
            <div className="flex gap-8 items-center">
              <div className="text-6xl bg-[#3030E2] p-3 flex items-center justify-center rounded-3xl text-[#00061B]">
                <ion-icon
                  name="enter"
                  style={{ translate: '-3px 0' }}
                ></ion-icon>
              </div>
              <div className="flex flex-col gap-1">
                <h1 className="text-4xl">Join a group</h1>
                <h2 className="text-2xl font-light text-[#CCCCCC]">
                  Enter the group code
                </h2>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <span className="font-light text-[#EEEEEE] text-2xl">
                Group code
              </span>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleJoinGroup(groupId);
                }}
              >
                <fieldset
                  disabled={processing}
                  className="flex items-center text-3xl gap-5"
                >
                  <input
                    value={groupId}
                    onChange={(e) => setGroupId(e.target.value)}
                    className="border-none outline-none bg-[#333333] rounded-2xl p-3 px-4 flex-1"
                  ></input>
                  <button
                    type="submit"
                    className="size-15 shrink-0 flex items-center justify-center rounded-full bg-[#3030E2] text-white text-5xl [--ionicon-stroke-width:44px] hover:cursor-pointer hover:brightness-125"
                  >
                    <ion-icon
                      name="arrow-forward"
                      style={{ translate: '0.5px 0' }}
                    ></ion-icon>
                  </button>
                </fieldset>
              </form>
            </div>
          </motion.dialog>
        )}
      </AnimatePresence>
    </>
  );
}

export default Group;
