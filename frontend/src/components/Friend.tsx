import { motion, AnimatePresence } from 'motion/react';
import { useContext, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';

import { useAuth } from '../context/AuthContext';
import { useErrorSuccess } from '../context/ErrorSuccessContext';
import { socket } from '../socket';
import { CurrStateContext } from '../pages/Home';
import { API_URL } from '../config';

export interface pendingReq {
  _id: string;
  username: string;
  profilePic?: {
    url: string | null;
    public_id: string | null;
  };
}

export interface RequestItem {
  receiver: pendingReq;
  sender: pendingReq;
}

export interface RequestResponse {
  data: RequestItem[];
}

interface FriendProps {
  setPendingRequests: Dispatch<SetStateAction<RequestItem[]>>;
  pendingRequets: RequestItem[];
}

function Friend({ setPendingRequests, pendingRequets }: FriendProps) {
  const { user, setUser } = useAuth();
  const currStateContext = useContext(CurrStateContext);

  const [selected, setSelected] = useState<number>(0);
  const [contact, setContact] = useState<string>('');
  const [processing, setProcessing] = useState<boolean>(false);

  const showErrorSuccess = useErrorSuccess();
  if (!user) return <div className="text-black text-4xl">Not authorized</div>;
  if (!currStateContext) return null;

  const { currModal, setCurrModal, setIsModal } = currStateContext;

  const handleRequest = async () => {
    try {
      setProcessing(true);
      const payload = { contactUsername: contact };

      const res = await fetch(`${API_URL}/api/requests/`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        showErrorSuccess(data.message || 'Something went wrong', 'bg-red-700');
        return;
      }

      const newPendingRequest: RequestItem = {
        receiver: { _id: data.data.receiver, username: contact },
        sender: { _id: data.data.sender, username: user.username },
      };

      setPendingRequests((prev) => [...prev, newPendingRequest]);

      setContact('');
    } catch (err) {
      showErrorSuccess('Cannot reach the server', 'bg-red-700');
    } finally {
      setProcessing(false);
    }
  };

  const handleCancelRequest = (contactUsername: string) => {
    setProcessing(true);
    const payload = { contactUsername };

    fetch(`${API_URL}/api/requests/cancel`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(async (res) => {
        const data = await res.json();

        if (!res.ok) {
          showErrorSuccess(
            data.message || 'Something went wrong',
            'bg-red-700',
          );
          return;
        }

        setPendingRequests((prev) =>
          prev.filter((e) => e.receiver.username !== contactUsername),
        );
      })
      .catch(() => showErrorSuccess('Cannot reach the server', 'bg-red-700'))
      .finally(() => setProcessing(false));
  };

  const handleAcceptRejectRequest = (
    pendingReq: pendingReq,
    status: 'accepted' | 'rejected',
  ) => {
    setProcessing(true);
    const payload = { contactUsername: pendingReq.username, status };

    fetch(`${API_URL}/api/requests/`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(async (res) => {
        const data = await res.json();

        if (!res.ok) {
          showErrorSuccess(
            data.message || 'Something went wrong',
            'bg-red-700',
          );
          return;
        }

        setPendingRequests((prev) =>
          prev.filter((e) => e.sender.username !== pendingReq.username),
        );

        if (status === 'accepted') {
          setUser((prev) => {
            if (!prev) return prev;

            return { ...prev, contacts: [...prev.contacts, pendingReq] };
          });

          socket.emit(
            'join-room',
            { id: pendingReq._id, group: false },
            (_res: { status: string; message: string }) => {},
          );
        }
      })
      .catch(() => showErrorSuccess('Cannot reach the server', 'bg-red-700'))
      .finally(() => setProcessing(false));
  };

  return (
    <>
      <AnimatePresence mode="popLayout">
        {currModal === 'addFriend' && (
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-(--bg) border border-(--gray-2) rounded-2xll p-15 py-11 pt-18 rounded-3xl w-[48%] h-180 flex flex-col gap-6 relative"
          >
            <button
              type="button"
              aria-label="close dialog"
              onClick={() => {
                setIsModal(false);
                setCurrModal(null);
              }}
              className="text-[#aaaaaa] rotate-45 top-1 right-1.5 absolute text-5xl hover:cursor-pointer"
            >
              <ion-icon aria-hidden="true" name="add"></ion-icon>
            </button>
            <div className="flex bg-black justify-between rounded-full text-2xl p-3 gap-10">
              <button
                type="button"
                onClick={() => setSelected(0)}
                className={`${selected == 0 ? 'bg-[#3a3a3a] text-white' : 'text-[#d5d5d5]'} rounded-full p-2 py-3 font-medium flex-1/2 hover:cursor-pointer`}
              >
                Add Friend
              </button>
              <button
                type="button"
                onClick={() => setSelected(1)}
                className={`${selected == 1 ? 'bg-[#3a3a3a]' : 'text-[#d5d5d5]'} rounded-full p-2 py-3 font-medium flex-1/2 hover:cursor-pointer relative`}
              >
                Requests
                {pendingRequets.filter(
                  (pendingRequet: RequestItem) =>
                    pendingRequet.receiver.username === user.username,
                ).length !== 0 && (
                  <span className="absolute bg-[#DA192A] rounded-full w-9 h-9 flex items-center justify-center top-1/2 -translate-y-1/2 right-1/5">
                    {
                      pendingRequets.filter(
                        (pendingRequet: RequestItem) =>
                          pendingRequet.receiver.username === user.username,
                      ).length
                    }
                  </span>
                )}
              </button>
            </div>

            {selected === 0 && (
              <div className="mt-10 flex flex-col gap-15 overflow-y-auto min-h-0 scrollbar scrollbar-thumb-gray-700 scrollbar-track-transparent">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleRequest();
                  }}
                  className="flex flex-col gap-6"
                >
                  <span className="text-3xl">
                    Please enter the username to send friend request
                  </span>
                  <div className="flex  text-3xl justify-between gap-4">
                    <label htmlFor="friend-username-input" className="sr-only">
                      Enter the friend username
                    </label>
                    <input
                      id="friend-username-input"
                      autoComplete="off"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      className="flex-9/10 bg-(--gray-3) border-none outline-none rounded-2xl p-3"
                    ></input>
                    <button
                      aria-label="send friend request"
                      disabled={processing}
                      type="submit"
                      className="size-16 shrink-0 flex items-center justify-center rounded-full bg-[#3030E2] text-4xl hover:cursor-pointer hover:brightness-125"
                    >
                      <span className="flex -rotate-30 translate-x-0.5 -translate-y-0.5">
                        <ion-icon aria-hidden="true" name="send"></ion-icon>
                      </span>
                    </button>
                  </div>
                </form>
                <div className="flex flex-col gap-5">
                  {pendingRequets.length !== 0 && (
                    <h2 className="text-xl text-[#cccccc] font-light">
                      Pending requests
                    </h2>
                  )}

                  <ul className="flex flex-col gap-8">
                    {pendingRequets.map(
                      (pendingRequest: RequestItem, index) =>
                        pendingRequest.receiver.username !== user.username && (
                          <li
                            key={index}
                            className="flex text-6xl items-center gap-7"
                          >
                            <ion-icon
                              aria-hidden="true"
                              name="person-circle"
                            ></ion-icon>
                            <span className="flex-1 text-4xl">
                              {pendingRequest.receiver.username}
                            </span>
                            <button
                              type="button"
                              aria-label={`cancel friend request to ${pendingRequest.receiver.username}`}
                              disabled={processing}
                              onClick={() =>
                                handleCancelRequest(
                                  pendingRequest.receiver.username,
                                )
                              }
                              className="text-3xl bg-[#D40F20] p-4 py-3 rounded-full hover:cursor-pointer hover:brightness-108"
                            >
                              Cancel
                            </button>
                          </li>
                        ),
                    )}
                  </ul>
                </div>
              </div>
            )}

            {selected == 1 && (
              <ul className="flex flex-col gap-8 mt-10 overflow-y-auto min-h-0 scrollbar scrollbar-thumb-gray-700 scrollbar-track-transparent">
                {pendingRequets.map(
                  (pendingRequest: RequestItem, index) =>
                    pendingRequest.receiver.username === user.username && (
                      <li
                        key={index}
                        className="flex text-6xl items-center gap-7"
                      >
                        {pendingRequest.sender.profilePic &&
                        pendingRequest.sender.profilePic.url ? (
                          <img
                            alt=""
                            className="size-13 rounded-full"
                            src={`${pendingRequest.sender.profilePic.url}`}
                          />
                        ) : (
                          <ion-icon
                            name="person-circle"
                            className="size-13"
                          ></ion-icon>
                        )}
                        <span className="flex-1 text-4xl">
                          {pendingRequest.sender.username}
                        </span>
                        <div className="flex gap-9">
                          <button
                            type="button"
                            aria-label={`Accept request from ${pendingRequest.sender.username}`}
                            disabled={processing}
                            onClick={() =>
                              handleAcceptRejectRequest(
                                pendingRequest.sender,
                                'accepted',
                              )
                            }
                            className="text-3xl bg-[#3030E2] p-4 py-3 rounded-full hover:cursor-pointer hover:brightness-108"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            aria-label={`Decline request from ${pendingRequest.sender.username}`}
                            disabled={processing}
                            onClick={() =>
                              handleAcceptRejectRequest(
                                pendingRequest.sender,
                                'rejected',
                              )
                            }
                            className="text-3xl bg-[#3D3D3D] p-4 py-3 rounded-full hover:cursor-pointer hover:brightness-108"
                          >
                            Decline
                          </button>
                        </div>
                      </li>
                    ),
                )}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Friend;
