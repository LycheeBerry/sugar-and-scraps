import { Cupcake } from '../components/Stickers'
import { Sketch } from './Sketch'

export default function MealPrepSketch() {
  return (
    <Sketch
      title="Meal-prep planner"
      art={<Cupcake className="w-24" />}
      plans={['weekly calendar page', 'suggest meals from the fridge', 'auto grocery list']}
    />
  )
}
