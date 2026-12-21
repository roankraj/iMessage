import { motion, AnimatePresence } from 'motion/react';

import type { Dispatch, SetStateAction } from 'react';
import type { modal } from '../types';

interface GroupProps {
  currModal: modal;
  setCurrModal: Dispatch<SetStateAction<modal>>;
  setIsModal: Dispatch<SetStateAction<boolean>>;
}

function Group({ currModal, setCurrModal, setIsModal }: GroupProps) {
  return (
    <>
      <AnimatePresence mode="popLayout">
        {currModal === 'group' && (
          <motion.div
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
              <ion-icon name="add-outline"></ion-icon>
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
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {currModal === 'createGroup' && (
          <motion.div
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
              <ion-icon name="add-outline"></ion-icon>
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
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {currModal === 'createPermaGroup' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-(--bg) border border-(--gray-2) rounded-2xll p-15 pt-12 py-11 rounded-3xl w-[35%] flex flex-col gap-6"
          >
            <span className="text-3xl">Please enter the name of the group</span>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="text-3xl flex flex-col gap-6"
            >
              <input
                placeholder="Group Name"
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
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {currModal === 'createTempGroup' && (
          <motion.div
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
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {currModal === 'joinGroup' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-(--bg) border border-(--gray-2) rounded-2xll p-15 pt-12 py-11 rounded-3xl w-[35%] flex flex-col gap-6"
          >
            <span className="text-3xl">
              Please enter the code to join a group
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
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Group;
