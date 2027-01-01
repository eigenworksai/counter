import { useRouter } from 'expo-router'
import LockScreen from '../components/LockScreen'
import { enterFocusMode } from '../lib/focusMode'

export default function IndexRoute() {
  const router = useRouter()
  const handleEnter = () => {
    void enterFocusMode()
    router.replace('/counter')
  }
  return <LockScreen onEnter={handleEnter} />
}
