import { useAuth } from '../context/AuthContext';

interface props {
  currContact: number;
  group: boolean;
  currGroup: number;
}

function ContactBar({ currContact, group, currGroup }: props) {
  const { user } = useAuth();

  if (!user) return <div className="text-black">...</div>;

  return (
    <div className="bg-(--bg-dark) border-b border-(--gray-6) flex items-center p-4 pl-7">
      <div className="flex items-center flex-1 gap-5">
        <button
          className={`text-5xl hover:cursor-pointer flex items-center justify-center`}
        >
          <ion-icon name="person-circle"></ion-icon>
        </button>
        <div className="flex flex-col justify-center">
          <span className="text-3xl hover:underline hover:cursor-pointer">
            {group
              ? user.groups[currGroup]?.name
              : user.contacts[currContact]?.username}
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
  );
}

export default ContactBar;
