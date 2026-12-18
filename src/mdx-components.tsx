import type { MDXComponents } from 'mdx/types'
import Image, {ImageProps} from 'next/image'
import { Publication } from './_components/Publication'
import Carousel from './_components/Carousel'

const components = {
  Publication,
  Carousel,
  Row: ({children}) => (
    <div className='media-row'>{children}</div>
  ),
  h1: ({children}) => (
    <h1>{children}</h1>
  ),
  h2: ({children}) => (
    <h2>{children}</h2>
  ),
  img: (props) => (
    <Image {...(props as ImageProps)} className='projects-image' />
  )
} satisfies MDXComponents
 
export function useMDXComponents(): MDXComponents {
  return components
}