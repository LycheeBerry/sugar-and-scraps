import type { CSSProperties, ReactNode } from 'react'
import { Doily } from '../components/Doily'
import { CoverArt } from './CoverArt'

/** Content for each page of the flip-through demo, in NB_W × NB_H units. */

function Endpaper({ children }: { children?: ReactNode }) {
  return (
    <div className="gingham-red relative h-full w-full" style={{ '--check': '14px', filter: 'saturate(0.55) brightness(1.12)' } as CSSProperties}>
      <div className="absolute inset-0 flex items-center justify-center" style={{ filter: 'saturate(1.8) brightness(0.9)' }}>
        {children}
      </div>
    </div>
  )
}

function Paper({ side, children }: { side: 'left' | 'right'; children: ReactNode }) {
  return (
    <div
      className="relative h-full w-full bg-cream"
      style={{
        backgroundImage:
          side === 'right'
            ? 'linear-gradient(90deg, transparent 52px, rgb(228 87 110 / 0.35) 52px 53.5px, transparent 53.5px), repeating-linear-gradient(transparent 0 27px, rgb(140 180 220 / 0.45) 27px 28px)'
            : 'linear-gradient(270deg, transparent 52px, rgb(228 87 110 / 0.35) 52px 53.5px, transparent 53.5px), repeating-linear-gradient(transparent 0 27px, rgb(140 180 220 / 0.45) 27px 28px)',
        boxShadow: side === 'right' ? 'inset 18px 0 18px -14px rgb(90 40 30 / 0.25)' : 'inset -18px 0 18px -14px rgb(90 40 30 / 0.25)',
      }}
    >
      <div className={`font-hand absolute inset-y-0 py-[30px] text-[22px] leading-[28px] text-cocoa ${side === 'right' ? 'left-[64px] right-6' : 'left-6 right-[64px]'}`}>
        {children}
      </div>
    </div>
  )
}

const Title = ({ children }: { children: ReactNode }) => (
  <h2 className="font-serif mb-[28px] text-[30px] leading-[28px] text-gingham">{children}</h2>
)

function BackCover() {
  return (
    <div
      className="gingham-red relative h-full w-full"
      style={{ '--check': '26px', borderRadius: '12px 4px 4px 12px', boxShadow: 'inset -14px 0 14px -10px rgb(90 15 30 / 0.35), inset 0 0 0 1px rgb(255 255 255 / 0.35)' } as CSSProperties}
    >
      <div className="lace absolute inset-x-0 top-0" />
      <div className="lace lace-bottom absolute inset-x-0 bottom-0" />
    </div>
  )
}

export interface PageDef {
  hard?: boolean
  node: ReactNode
}

export const NOTEBOOK_PAGES: PageDef[] = [
  { hard: true, node: <CoverArt /> },
  {
    hard: true,
    node: (
      <Endpaper>
        <div className="rotate-[-3deg] rounded-md bg-white px-6 py-5 text-center shadow-md">
          <p className="font-script text-3xl text-[#b8304a]">this book belongs to</p>
          <p className="font-hand mt-2 border-b-2 border-dashed border-petal pb-1 text-3xl text-cocoa">&nbsp;</p>
        </div>
      </Endpaper>
    ),
  },
  {
    node: (
      <Paper side="right">
        <Title>Contents</Title>
        <p>1 · strawberry shortcake ........ 3</p>
        <p>2 · lemon bars ..................... 5</p>
        <p>3 · cherry hand pies .............. 6</p>
        <p>4 · grandma’s sugar cookies ... 7</p>
        <p className="mt-[28px] text-bubblegum">♡ more coming soon</p>
      </Paper>
    ),
  },
  {
    node: (
      <Paper side="left">
        <Title>Strawberry shortcake</Title>
        <p>serves 6 · 40 min</p>
        <p>☐ 2 cups flour</p>
        <p>☐ ¼ cup sugar</p>
        <p>☐ 1 tbsp baking powder</p>
        <p>☐ ½ cup cold butter</p>
        <p>☐ ¾ cup cream</p>
        <p>☐ 1 lb strawberries</p>
        <p>☐ whipped cream, lots</p>
      </Paper>
    ),
  },
  {
    node: (
      <Paper side="right">
        <p>1. rub butter into the dry stuff</p>
        <p>2. stir in cream, just until shaggy</p>
        <p>3. pat out, cut rounds, bake 15 min at 425°</p>
        <p>4. macerate berries w/ sugar</p>
        <p>5. split, pile high, devour</p>
        <p className="mt-[28px] -rotate-2 text-bubblegum">note: double the berries next time!!</p>
      </Paper>
    ),
  },
  {
    node: (
      <Paper side="left">
        <Title>Lemon bars</Title>
        <p>☐ shortbread crust</p>
        <p>☐ 4 eggs</p>
        <p>☐ 1½ cups sugar</p>
        <p>☐ 3 lemons, zest + juice</p>
        <p>☐ powdered sugar to dust</p>
      </Paper>
    ),
  },
  {
    node: (
      <Paper side="right">
        <Title>Cherry hand pies</Title>
        <p>☐ pie dough</p>
        <p>☐ 2 cups cherries</p>
        <p>☐ cornstarch + sugar</p>
        <p>☐ egg wash, sparkly sugar</p>
      </Paper>
    ),
  },
  {
    node: (
      <Paper side="left">
        <div className="flex h-full flex-col items-center justify-center text-center">
          <div className="relative w-48">
            <Doily className="w-full" color="#f7c9d2" />
            <p className="font-script absolute inset-0 flex items-center justify-center text-3xl text-gingham">to be continued</p>
          </div>
        </div>
      </Paper>
    ),
  },
  { hard: true, node: <Endpaper /> },
  { hard: true, node: <BackCover /> },
]
