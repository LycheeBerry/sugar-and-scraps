import { Bow } from '../components/Stickers'
import { Sketch } from './Sketch'

export default function BinderSketch() {
  return (
    <Sketch
      title="Recipe binder"
      art={<Bow className="w-28" />}
      plans={[
        'quilted cover with lace trim',
        'page-flip animation',
        'handwritten recipe cards',
        'drag-and-drop stickers & washi tape',
        'browse recipes by mood',
        'scale servings, check off steps',
      ]}
    />
  )
}
