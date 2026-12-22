import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router';

interface UserForm {
  username?: string;
  email: string;
  password: string;
}

function Welcome({
  API,
  onLogin,
}: {
  API: string;
  onLogin: () => Promise<void>;
}) {
  const [selected, setSelected] = useState<number>(0);
  const [passHidden, setPassHidden] = useState<boolean>(true);

  const [username, setUsername] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const navigate = useNavigate();

  function login() {
    setLoading(true);
    setError('');

    const user: UserForm = {
      email: email,
      password: password,
    };

    fetch(`${API}/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(user),
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error('Login failed');
        }

        return res.json();
      })
      .then(async (data) => {
        if (data.status !== 'success') throw new Error('some error happened');

        await onLogin();
        navigate('/', { replace: true });
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Something went wrong');

        setTimeout(() => {
          setError('');
        }, 5000);
      })
      .finally(() => {
        setLoading(false);
      });
  }

  function signup() {
    setLoading(true);
    setError('');

    const user: UserForm = {
      username: username,
      email: email,
      password: password,
    };

    fetch(`${API}/users/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error('Registration failed');
        }

        return res.json();
      })
      .then((data) => {
        if (data.status !== 'success') throw new Error('some error happened');

        setSelected(3);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Something went wrong');

        setTimeout(() => {
          setError('');
        }, 5000);
      })
      .finally(() => {
        setLoading(false);
      });
  }

  return (
    <div className="bg-(--bg) w-full h-screen flex min-w-0 relative">
      <div className="bg-(--bg-dark) flex flex-col w-1/4 min-w-104 border-r border-(--gray-6)">
        <div className="text-6xl font-semibold py-5 pl-9 h-fit">iMessage</div>
        <ul className="mt-10 flex flex-col ml-9 text-3xl gap-5">
          <li>
            <button
              onClick={() => {
                setSelected(0);
                setPassHidden(true);
              }}
              className={`flex items-center w-[90%] gap-9 hover:cursor-pointer p-3 rounded-2xl ${selected == 0 ? 'bg-[#6128c4]' : 'hover:bg-(--gray-3)'}`}
            >
              <ion-icon
                name={selected === 0 ? 'log-in' : 'log-in-outline'}
                className="text-6xl"
              ></ion-icon>
              <span>Login</span>
            </button>
          </li>
          <li>
            <button
              onClick={() => {
                setSelected(1);
                setPassHidden(true);
              }}
              className={`flex items-center w-[90%] gap-9 hover:cursor-pointer p-3 rounded-2xl ${selected == 1 ? 'bg-[#6128c4]' : 'hover:bg-(--gray-3)'}`}
            >
              <ion-icon
                name={selected === 1 ? 'time' : 'time-outline'}
                className="text-6xl"
              ></ion-icon>
              <span>Group</span>
            </button>
          </li>
        </ul>
      </div>
      <div className="flex-1 flex flex-col min-w-0 min-h-0 relative">
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="bg-red-700 text-2xl top-15 left-1/2 absolute -translate-x-1/2 p-5 py-2 rounded-sm"
            >
              {`Error: ${error}`}
            </motion.div>
          )}
        </AnimatePresence>

        {selected == 0 && (
          <div className="m-auto flex flex-col gap-9 w-[38%]">
            <h1 className="font-medium text-4xl mb-1">Login to your account</h1>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                login();
              }}
              className="text-2xl flex flex-col gap-6"
            >
              <div className="flex flex-col gap-2">
                <label>Email</label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  className="border-none outline-none bg-(--gray-3) rounded-xl p-3 px-4"
                  placeholder="email@example.com"
                ></input>
              </div>
              <div className="flex flex-col gap-2">
                <label>Password</label>
                <div className="flex items-center bg-(--gray-3) rounded-xl p-3 px-4">
                  <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type={passHidden ? 'password' : 'text'}
                    className="border-none outline-none w-full"
                  ></input>
                  <button
                    type="button"
                    onClick={() => setPassHidden(!passHidden)}
                    className="flex items-center justify-center hover:cursor-pointer text-gray-300"
                  >
                    <ion-icon
                      name={passHidden ? 'eye-off-outline' : 'eye-outline'}
                    ></ion-icon>
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-3 mt-6">
                <button
                  type="submit"
                  disabled={loading}
                  className={` rounded-xl p-3 w-full hover:cursor-pointer hover:brightness-110 ${loading ? 'bg-[#0016a3]' : 'bg-[#001DDA]'}`}
                >
                  {loading ? 'Please wait...' : 'Login'}
                </button>
                <div>
                  <span>Don't have a account ?</span>
                  <button
                    type="button"
                    onClick={() => setSelected(2)}
                    className="text-red-600 hover:cursor-pointer hover:text-red-400 ml-2"
                  >
                    Signup
                  </button>
                </div>
              </div>
            </form>
            <div className="flex justify-between items-center gap-2">
              <div className="bg-gray-400 w-full h-0.5"></div>
              <span className="text-gray-400 uppercase text-md">OR</span>
              <div className="bg-gray-400 w-full h-0.5"></div>
            </div>
            <div>
              <button className="w-full text-center bg-(--gray-3) rounded-xl p-3 text-2xl hover:cursor-pointer hover:bg-[#444444]">
                Log in with Google
              </button>
            </div>
          </div>
        )}

        {selected == 1 && (
          <div className="m-auto translate-y-13 flex flex-col w-[38%] text-2xl">
            <form
              onSubmit={(e) => {
                e.preventDefault();
              }}
              className=" flex flex-col"
            >
              <label className="text-3xl mb-5">
                Please enter the safe code of the group
              </label>
              <div className="flex bg-(--gray-3) p-3 rounded-xl">
                <input
                  type={passHidden ? 'password' : 'text'}
                  className="border-none outline-none w-full"
                ></input>
                <button
                  type="button"
                  onClick={() => setPassHidden(!passHidden)}
                  className="flex items-center justify-center hover:cursor-pointer text-gray-300"
                >
                  <ion-icon
                    name={passHidden ? 'eye-off-outline' : 'eye-outline'}
                  ></ion-icon>
                </button>
              </div>
              <button className="bg-[#3030E2] hover:cursor-pointer mt-10 hover:brightness-110 p-3 rounded-xl">
                Next
              </button>
            </form>
            <div className="mt-20 flex items-start gap-4 bg-[rgba(33,39,204,0.4)] p-4 rounded-xl">
              <ion-icon
                name="alert-circle-outline"
                className="w-8 h-8 shrink-0"
              ></ion-icon>
              <div>
                This is a temporary group and will be deleted after everyone
                disconnects. The safe code will be needed by users to join the
                group. No logins needed.
              </div>
            </div>
          </div>
        )}

        {selected == 2 && (
          <div className="m-auto flex flex-col gap-9 w-[38%]">
            <div className="flex flex-col gap-2">
              <h1 className="font-medium text-4xl ">Welcome to iMessage</h1>
              <span className="font-light text-xl">
                Please fill the details to create an account
              </span>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                signup();
              }}
              className="text-2xl flex flex-col gap-6"
            >
              <div className="flex flex-col gap-2">
                <label>Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="border-none outline-none bg-(--gray-3) rounded-xl p-3 px-4"
                ></input>
              </div>
              <div className="flex flex-col gap-2">
                <label>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="border-none outline-none bg-(--gray-3) rounded-xl p-3 px-4"
                ></input>
              </div>
              <div className="flex flex-col gap-2">
                <label>Password</label>
                <div className="flex items-center bg-(--gray-3) rounded-xl p-3 px-4">
                  <input
                    type={passHidden ? 'password' : 'text'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="border-none outline-none w-full"
                  ></input>
                  <button
                    type="button"
                    onClick={() => setPassHidden(!passHidden)}
                    className="flex items-center justify-center hover:cursor-pointer text-gray-300"
                  >
                    <ion-icon
                      name={passHidden ? 'eye-off-outline' : 'eye-outline'}
                    ></ion-icon>
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-3 mt-6">
                <button
                  type="submit"
                  disabled={loading}
                  className={` rounded-xl p-3 w-full hover:cursor-pointer hover:brightness-110 ${loading ? 'bg-[#0016a3]' : 'bg-[#001DDA]'}`}
                >
                  {loading ? 'Please wait...' : 'Signup'}
                </button>
              </div>
            </form>
          </div>
        )}

        {selected == 3 && (
          <div className="m-auto flex flex-col bg-[#222222] p-9 rounded-2xl border border-(--gray-6)">
            <div className="flex flex-col items-center">
              <div className="text-9xl">
                <ion-icon name="mail"></ion-icon>
              </div>
              <div className="flex flex-col gap-2 items-center">
                <span className="text-3xl font-medium">Check your email</span>
                <span className="text-2xl ">
                  {`We sent a verification link to ${email}`}
                </span>
              </div>
            </div>
            <button className="bg-[#001DDA] hover:brightness-110 rounded-xl p-3 text-2xl mt-12 hover:cursor-pointer">
              Resend Email
            </button>
            <AnimatePresence>
              <motion.button
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
                onClick={() => {
                  setPassHidden(true);
                  setSelected(2);
                }}
                className="text-xl text-[#D5D5D5] hover:cursor-pointer mt-9 -mb-1"
              >
                Back to signup
              </motion.button>
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

export default Welcome;
