import type { HalloweenViewProps } from '../../engine/types'
import { PlaceholderPhone } from '../../framework/Placeholder'
import type { State } from './engine'
import { meta } from './meta'

export default function Phone(props: HalloweenViewProps<State>) {
  return <PlaceholderPhone {...props} meta={meta} />
}
