/**
 * Sistema de Iconografía Profesional
 * 
 * Librería: Lucide Icons
 * Estilo: Outline consistente
 * Grosor: 2px (stroke-width)
 * Tamaño base: 20px
 * 
 * Diseñado para dashboards administrativos y aplicaciones empresariales
 */

import {
  // Navegación y UI
  ArrowLeft,
  ChevronDown,
  X,
  Search,
  Filter,
  MoreVertical,
  
  // Usuarios y Roles
  User,
  Shield,
  Users,
  
  // Acciones principales
  Plus,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Download,
  Upload,
  Save,
  Trash2,
  Edit3,
  
  // Comunicación
  Phone,
  Mail,
  MapPin,
  Copy,
  ExternalLink,
  
  // Datos y documentos
  FileText,
  FileSpreadsheet,
  Image,
  Package,
  ShoppingBag,
  CreditCard,
  Banknote,
  Receipt,
  
  // Estados y feedback
  AlertCircle,
  Info,
  XCircle,
  CheckCircle,
  AlertTriangle,
  
  // Estadísticas
  TrendingUp,
  BarChart3,
  PieChart,
  Activity,
  
  // Sistema
  Settings,
  LogOut,
  Calendar,
  Clock3,
  Hash,
  Briefcase,
  List,
  
  // Navegación de contenido
  Home,
  LayoutDashboard,
  FolderOpen,
  
  // Filtros y ordenamiento
  SlidersHorizontal,
  ArrowUpDown,
} from 'lucide-react';

/**
 * Componente Icon - Wrapper profesional para todos los íconos
 * 
 * @param {string} name - Nombre del ícono del catálogo
 * @param {number} size - Tamaño en píxeles (default: 20)
 * @param {string} className - Clases CSS adicionales
 * @param {object} props - Props adicionales para el ícono
 */
export const Icon = ({ name, size = 20, className = '', ...props }) => {
  const icons = {
    // Navegación
    'arrow-left': ArrowLeft,
    'chevron-down': ChevronDown,
    'x': X,
    'search': Search,
    'filter': Filter,
    'more': MoreVertical,
    
    // Usuarios
    'user': User,
    'shield': Shield,
    'users': Users,
    
    // Acciones
    'plus': Plus,
    'check': Check,
    'check-circle': CheckCircle2,
    'clock': Clock,
    'eye': Eye,
    'eye-off': EyeOff,
    'download': Download,
    'upload': Upload,
    'save': Save,
    'trash': Trash2,
    'edit': Edit3,
    
    // Comunicación
    'phone': Phone,
    'mail': Mail,
    'map-pin': MapPin,
    'copy': Copy,
    'external-link': ExternalLink,
    
    // Documentos
    'file': FileText,
    'excel': FileSpreadsheet,
    'image': Image,
    'package': Package,
    'shopping-bag': ShoppingBag,
    'credit-card': CreditCard,
    'banknote': Banknote,
    'receipt': Receipt,
    
    // Estados
    'alert-circle': AlertCircle,
    'info': Info,
    'x-circle': XCircle,
    'check-circle-filled': CheckCircle,
    'alert-triangle': AlertTriangle,
    
    // Estadísticas
    'trending-up': TrendingUp,
    'bar-chart': BarChart3,
    'pie-chart': PieChart,
    'activity': Activity,
    
    // Sistema
    'settings': Settings,
    'logout': LogOut,
    'calendar': Calendar,
    'clock-3': Clock3,
    'hash': Hash,
    'briefcase': Briefcase,
    'list': List,
    
    // Dashboard
    'home': Home,
    'dashboard': LayoutDashboard,
    'folder': FolderOpen,
    
    // Filtros
    'sliders': SlidersHorizontal,
    'sort': ArrowUpDown,
  };

  const IconComponent = icons[name];
  
  if (!IconComponent) {
    console.warn(`Icon "${name}" not found in catalog`);
    return null;
  }

  return (
    <IconComponent 
      size={size} 
      strokeWidth={2}
      className={className}
      {...props}
    />
  );
};

/**
 * Componente IconButton - Botón con ícono profesional
 * Uso: acciones secundarias, herramientas, quick actions
 */
export const IconButton = ({ 
  icon, 
  onClick, 
  size = 20,
  variant = 'ghost',
  className = '',
  title,
  ...props 
}) => {
  const baseStyles = 'inline-flex items-center justify-center rounded-md transition-all duration-200';
  const variants = {
    ghost: 'hover:bg-gray-100 dark:hover:bg-gray-800',
    solid: 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700',
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    danger: 'hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20',
  };
  
  return (
    <button
      onClick={onClick}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      title={title}
      style={{ padding: '0.5rem' }}
      {...props}
    >
      <Icon name={icon} size={size} />
    </button>
  );
};

/**
 * Hook personalizado para íconos de estado
 */
export const useStatusIcon = (estado) => {
  const statusIcons = {
    'Pendiente': { icon: 'clock', color: 'text-amber-500' },
    'Visto': { icon: 'check-circle', color: 'text-green-500' },
    'Rechazado': { icon: 'x-circle', color: 'text-red-500' },
  };
  
  return statusIcons[estado] || { icon: 'info', color: 'text-gray-500' };
};

/**
 * Catálogo de íconos por categoría
 * Para referencia rápida del equipo
 */
export const ICON_CATALOG = {
  navigation: ['arrow-left', 'chevron-down', 'x', 'search', 'filter', 'more'],
  users: ['user', 'shield', 'users'],
  actions: ['plus', 'check', 'clock', 'eye', 'download', 'save', 'trash', 'edit'],
  communication: ['phone', 'mail', 'map-pin', 'copy', 'external-link'],
  documents: ['file', 'excel', 'image', 'package', 'receipt'],
  status: ['alert-circle', 'info', 'x-circle', 'check-circle-filled', 'alert-triangle'],
  stats: ['trending-up', 'bar-chart', 'pie-chart', 'activity'],
  system: ['settings', 'logout', 'calendar', 'hash'],
};
