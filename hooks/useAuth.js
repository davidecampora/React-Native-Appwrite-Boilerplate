import { useEffect, useState } from "react";
import { account, getUser, OauthSignin, SignInWithApple } from "../lib/appwrite";

//improvable
export default function useAuth() {
    const [user, setUser] = useState(null);
    const [loggedIn, setLoggedIn] = useState(false);
    const [error,setError] = useState(null)
    const [loaded,setLoaded] = useState(false)

    useEffect(()=>{
        getUser()
        .then((account)=>{
            setUser(account)
            setLoggedIn(true);
        })
        .catch(setError)
        .finally(()=>{
            setLoaded(true)
        })
    },[])

    useEffect(()=>{
        setLoggedIn( user ? true : false )
    },[user])

    const logout = async ()=>{
        await account.deleteSession({
            sessionId: "current"
          })
        setUser(null)
    }

    const login = async (provider, credential = undefined)=>{
        
        switch (provider) {
            case "google":
                try {
                    await OauthSignin("google");
                } catch (error) {
                    setError(error)
                }
                break;

            case "apple":
                try {
                    await SignInWithApple(credential);
                } catch (error) {
                    setError(error)
                }
                break;
            default:
                setError("This provider is not supported");
                break
        }   

        try {
            setUser(await getUser())
        } catch (error) {
            setError(error)
        }
    }

    return {loggedIn,user,login,logout,error,loaded}
}