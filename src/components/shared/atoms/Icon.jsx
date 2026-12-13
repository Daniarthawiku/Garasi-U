import {
  AtSign,
  BadgeCheck,
  Bike,
  Calendar,
  CalendarCheck,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  CircleAlert,
  CircleCheck,
  CirclePlus,
  CreditCard,
  Download,
  Droplet,
  Eye,
  EyeOff,
  FileText,
  Fuel,
  Gauge,
  Info,
  Loader2,
  Lock,
  LogIn,
  Minus,
  Pencil,
  ReceiptText,
  RefreshCw,
  Save,
  ScrollText,
  Sparkles,
  Trash2,
  TrendingUp,
  TriangleAlert,
  User,
  UserPlus,
  Wallet,
  Wrench,
  X,
} from "lucide-react";

const ICON_MAP = {
  account_balance_wallet: Wallet,
  add_circle: CirclePlus,
  alternate_email: AtSign,
  build_circle: Wrench,
  calendar_month: Calendar,
  check: Check,
  check_circle: CircleCheck,
  chevron_left: ChevronLeft,
  chevron_right: ChevronRight,
  close: X,
  delete: Trash2,
  description: FileText,
  directions_car: Car,
  edit: Pencil,
  error: CircleAlert,
  event_available: CalendarCheck,
  file_download: Download,
  history_edu: ScrollText,
  info: Info,
  loader: Loader2,
  local_gas_station: Fuel,
  lock: Lock,
  login: LogIn,
  oil_barrel: Droplet,
  payments: CreditCard,
  person: User,
  person_add: UserPlus,
  receipt_long: ReceiptText,
  refresh: RefreshCw,
  save: Save,
  sparkles: Sparkles,
  speed: Gauge,
  trending_flat: Minus,
  trending_up: TrendingUp,
  two_wheeler: Bike,
  unfold_more: ChevronsUpDown,
  verified: BadgeCheck,
  visibility: Eye,
  visibility_off: EyeOff,
  warning: TriangleAlert,
  water_drop: Droplet,
};

/**
 * [Atomic Design: ATOM — Shared]
 * Icon — Wrapper icon berbasis lucide-react (menggantikan Google Material Symbols).
 */
export default function Icon({ name, size = 18, className = "" }) {
  const IconComponent = ICON_MAP[name] || Info;
  return (
    <IconComponent
      size={size}
      strokeWidth={1.85}
      aria-hidden="true"
      className={`inline-block shrink-0 ${className}`}
    />
  );
}
