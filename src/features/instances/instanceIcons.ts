import {
  Bookmark,
  Briefcase,
  Camera,
  Code2,
  Gamepad2,
  Home,
  LayoutGrid,
  Music,
  ShoppingBag,
  Star
} from "lucide-react"
import type { ComponentType, CSSProperties } from "react"

import type { InstanceIconId } from "../../core"

export type InstanceIconComponent = ComponentType<{
  className?: string
  style?: CSSProperties
}>

export const INSTANCE_ICON_MAP: Record<InstanceIconId, InstanceIconComponent> =
  {
    grid: LayoutGrid,
    briefcase: Briefcase,
    home: Home,
    code: Code2,
    bookmark: Bookmark,
    "shopping-bag": ShoppingBag,
    "gamepad-2": Gamepad2,
    "music-2": Music,
    camera: Camera,
    star: Star
  }

export const getInstanceIcon = (iconId?: string): InstanceIconComponent => {
  if (iconId && iconId in INSTANCE_ICON_MAP) {
    return INSTANCE_ICON_MAP[iconId as InstanceIconId]
  }
  return LayoutGrid
}
