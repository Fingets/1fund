/**
 * Icon mapping utility to map old icon names to lucide-react icons
 */
import {
  Activity,
  ArrowLeft,
  Bell,
  Calendar,
  Check,
  ChevronLeft,
  Edit,
  Eye,
  EyeOff,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Minus,
  Moon,
  Package,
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
  CheckCircle2,
  LucideIcon,
} from "lucide-react";

export const iconMap: Record<string, LucideIcon> = {
  activity: Activity,
  back: ChevronLeft,
  bell: Bell,
  billing: CreditCard,
  calendar: Calendar,
  check: Check,
  contact: MessageCircle,
  dashboard: LayoutDashboard,
  default: AlertCircle,
  dots: MoreVertical,
  edit: Edit,
  empty: FileText,
  eye: Eye,
  "left-arrow": ArrowLeft,
  logout: LogOut,
  menu: Menu,
  message: MessageSquare,
  minus: Minus,
  moon: Moon,
  payroll: CreditCard,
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
};

/**
 * Get a lucide-react icon component by name
 */
export function getIcon(name: string): LucideIcon {
  return iconMap[name] || iconMap.default;
}

/**
 * Icon component wrapper for backward compatibility
 * This will be removed after all usages are migrated
 */
export function Icon({
  name,
  size = 16,
  className,
  ...props
}: {
  name: string;
  size?: number;
  className?: string;
  [key: string]: any;
}) {
  const IconComponent = getIcon(name);
  return <IconComponent size={size} className={className} {...props} />;
}
