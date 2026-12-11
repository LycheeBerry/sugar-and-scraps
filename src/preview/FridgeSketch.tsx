import { Fridge } from '../components/Fridge'
import { Sketch } from './Sketch'

export default function FridgeSketch() {
  return (
    <Sketch
      title="Retro fridge"
      art={<Fridge className="w-36" />}
      plans={['tap to open the door', 'pantry & grocery inventory', 'expiration date reminders', 'magnet notes on the door']}
    />
  )
}
