/**
 * Icon mapping utility to map old icon names to lucide-react icons
 */
import { createElement } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowUp,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronDown,
  Download,
  Edit,
  Eye,
  File,
  Gift,
  Globe,
  LayoutDashboard,
  Landmark,
  Loader2,
  LogOut,
  Menu,
  MessageSquare,
  Minus,
  Moon,
  Package,
  Plus,
  Search,
  Settings,
  Sun,
  Trash2,
  Users,
  X,
  MoreVertical,
  FileText,
  CreditCard,
  HelpCircle,
  BarChart3,
  MessageCircle,
  AlertCircle,
  Heart,
  Clock,
  Link,
  MapPin,
  LucideIcon,
  LucideProps,
} from "lucide-react";

export const iconMap: Record<string, LucideIcon> = {
  activity: Activity,
  "alert-circle": AlertCircle,
  "arrow-down": ChevronDown,
  "arrow-up": ArrowUp,
  back: ChevronLeft,
  bank: Landmark,
  bell: Bell,
  billing: CreditCard,
  calendar: Calendar,
  check: Check,
  "check-circle": CheckCircle2,
  clock: Clock,
  contact: MessageCircle,
  dashboard: LayoutDashboard,
  default: AlertCircle,
  dots: MoreVertical,
  download: Download,
  edit: Edit,
  empty: FileText,
  eye: Eye,
  file: File,
  gift: Gift,
  globe: Globe,
  heart: Heart,
  "left-arrow": ArrowLeft,
  link: Link,
  loader: Loader2,
  location: MapPin,
  logout: LogOut,
  menu: Menu,
  message: MessageSquare,
  minus: Minus,
  moon: Moon,
  payroll: CreditCard,
  plus: Plus,
  products: Package,
  recurring: BarChart3,
  report: BarChart3,
  search: Search,
  settings: Settings,
  speech: MessageCircle,
  sun: Sun,
  support: HelpCircle,
  trash: Trash2,
  users: Users,
  x: X,
};

/**
 * Get a lucide-react icon component by name
 */
export function getIcon(name: string): LucideIcon {
  return iconMap[name] || iconMap.default;
}

type IconProps = Omit<LucideProps, "name" | "ref"> & {
  name: string;
};

/**
 * Icon component wrapper for backward compatibility
 * This will be removed after all usages are migrated.
 *
 * Rendered via createElement: getIcon() only SELECTS a component from the
 * static map above (it never creates one), so no component is defined during
 * render.
 */
export function Icon({ name, size = 16, className, ...props }: IconProps) {
  return createElement(getIcon(name), { size, className, ...props });
}
