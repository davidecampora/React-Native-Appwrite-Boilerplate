
import { useContext } from "react";
import { Button, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthContext } from "../_layout";

export default function Home() {
  const {logout} = useContext(AuthContext)

  return (
    <SafeAreaView>
      <Text>You are logged in</Text>
      <Button title="logout" onPress={async ()=>{
        await logout()
      }}/>
    </SafeAreaView>
  );
}
