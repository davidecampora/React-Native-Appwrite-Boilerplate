import { makeRedirectUri } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { Account, Client, Functions } from 'react-native-appwrite';

const client = new Client();
client
  .setEndpoint(process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT)
  .setProject(process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID)   // Your Project ID
  .setPlatform('com.company.appname');   // Your package name / bundle identifier

const functions = new Functions(client);
const account = new Account(client);

async function SignInWithApple(credential) {
    if (credential) {
        let requestBody = {}
        requestBody["code"] = credential.authorizationCode 
        requestBody["firstName"] = credential.fullName.givenName
        requestBody["lastName"] = credential.fullName.familyName
        const jsonBody = JSON.stringify(requestBody)

        const response = await functions.createExecution({
            functionId:"sign-in-with-apple",
            body:jsonBody,
            method:"POST",
            headers: {"Content-Type": "application/json"}
        })
        if (response.responseStatusCode != 200) {
            throw new Error("Error occurred during the access");
        }else{
            const secret = JSON.parse(response.responseBody)["secret"]
            const userId = JSON.parse(response.responseBody)["userId"]

            try {
                const session = await account.createSession({userId:userId, secret:secret})
                return session
            } catch (error) {
                throw new Error(error);
            } 
        }
    }else{
        throw new Error("Missing credentials");
    }
}

async function OauthSignin(provider) {
    const deepLink = new URL(makeRedirectUri({ preferLocalhost: true }));
    const scheme = `${deepLink.protocol}//`; // 'appwrite-callback-://'

    // Start OAuth flow
    const loginUrl = await account.createOAuth2Token({
        provider,
        success: `${deepLink}`,
        failure: `${deepLink}`
    });

    // Open loginUrl and listen for the scheme redirect
    const result = await WebBrowser.openAuthSessionAsync(`${loginUrl}`, scheme);
    if (result.type == "success") {
        // Extract credentials from OAuth redirect URL
        const url = new URL(result.url);
        const secret = url.searchParams.get('secret');
        const userId = url.searchParams.get('userId');

        const session = await account.createSession(userId, secret);
        return session
    } else {
        throw new Error("There was an error during the login with "+provider);
    }
}

async function getUser() {
    try {
      return await account.get();
    } catch (error) {
      throw new Error("No user logged in");
    }
}

async function updateSession() {
    const session = await account.getSession({sessionId: "current"})
    if (session) {
        try {
            account.updateSession({
                sessionId: session.$id // sessionId
            }); 
        } catch (error) {
            throw new Error(error);
        }
    }else{
        throw new Error("there is no active session");
    }
}

export { account, getUser, OauthSignin, SignInWithApple };

