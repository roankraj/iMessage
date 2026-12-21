import { motion, AnimatePresence } from 'motion/react';

import type { Dispatch, SetStateAction } from 'react';
import type { modal } from '../types';

interface FriendProps {
  currModal: modal;
  setCurrModal: Dispatch<SetStateAction<modal>>;
  setIsModal: Dispatch<SetStateAction<boolean>>;
}

function Friend({ currModal, setCurrModal, setIsModal }: FriendProps) {
  return (
    <>
      <AnimatePresence mode="popLayout">
        {currModal === 'addFriend' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-(--bg) border border-(--gray-2) rounded-2xll p-15 pt-12 py-11 rounded-3xl w-[35%] flex flex-col gap-6"
          >
            <span className="text-3xl">
              Please enter the code to send your friend request
            </span>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="text-3xl flex flex-col gap-6"
            >
              <input
                placeholder="User Code"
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

export default Friend;
