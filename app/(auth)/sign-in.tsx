import { Text, View } from 'react-native'
import {Link} from "expo-router";

const SignIn = () => {
    return (
        <View>
            <Text>SignIn</Text>
            <Link href="/(auth)/sign-up">Create Account</Link>
            <Link href="/">go back</Link>
        </View>
    )
}

export default SignIn