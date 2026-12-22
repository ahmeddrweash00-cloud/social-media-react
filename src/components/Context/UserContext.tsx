import { createContext, useState } from 'react'
import { useEffect } from 'react'
import type { Dispatch, ReactNode, SetStateAction } from 'react'
import { jwtDecode } from "jwt-decode";
interface UsercontexType {
  userToken: string | null
  setUserToken: Dispatch<SetStateAction<string | null>>
  myid:string|null
}

export const UserContext = createContext<UsercontexType >({
  userToken: null,
  setUserToken: () => {},
  myid:null
})

export default function UserContextProvider({ children }: { children: ReactNode }) {

  const [userToken, setUserToken] = useState<string | null>(localStorage.getItem('userToken'))
  const [myid, setMyid] = useState<string|null>(null)
  useEffect(() => {
    if(userToken){
      const {user}:{user:string} = jwtDecode(userToken);
      setMyid(user)
    }
   
  }, [userToken])
  

  useEffect(() => {
   if(localStorage.getItem("userToken")) {
    setUserToken(localStorage.getItem('userToken'))
   }
  },[])

  return (
    <UserContext.Provider value={{ userToken, setUserToken ,myid}}>
      {children}
    </UserContext.Provider>
  )
}
