import React, { useState } from 'react';
import { LogOut, Menu, X, Building2, Users, BookOpen, ClipboardCheck, BarChart3, FileText, CreditCard, History, Award, Layout, FolderTree, Send, ChevronDown, ChevronUp, Shield, Mail } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { NotificationBell } from '../NotificationBell';

interface DashboardLayoutProps {
  children: React.ReactNode;
  activePage: string;
  onNavigate: (page: string, itemId?: string) => void;
}

interface MenuItem {
  id: string;
  label: string;
  icon: any;
  children?: MenuItem[];
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children, activePage, onNavigate }) => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedMenus, setExpandedMenus] = useState<string[]>(['company-management', 'content-management', 'phishing-campaigns']);

  const toggleMenu = (menuId: string) => {
    setExpandedMenus(prev =>
      prev.includes(menuId)
        ? prev.filter(id => id !== menuId)
        : [...prev, menuId]
    );
  };

  const getMenuItems = (): MenuItem[] => {
    if (user?.role === 'PLATFORM_ADMIN') {
      return [
        { id: 'dashboard', label: 'لوحة التحكم', icon: BarChart3 },
        {
          id: 'company-management',
          label: 'إدارة الشركات',
          icon: Building2,
          children: [
            { id: 'companies', label: 'الشركات', icon: Building2 },
            { id: 'users', label: 'المستخدمين', icon: Users },
            { id: 'subscriptions', label: 'الاشتراكات والفواتير', icon: CreditCard },
          ]
        },
        {
          id: 'content-management',
          label: 'إدارة المحتوى التدريبي',
          icon: BookOpen,
          children: [
            { id: 'courses', label: 'الدورات', icon: BookOpen },
            { id: 'exams', label: 'الاختبارات', icon: ClipboardCheck },
            { id: 'certificates', label: 'قوالب الشهادات', icon: Award },
          ]
        },
        {
          id: 'phishing-campaigns',
          label: 'Phishing Campaigns',
          icon: Shield,
          children: [
            { id: 'phishing-management', label: 'Campaign Requests', icon: Shield },
            { id: 'phishing-templates', label: 'Email Templates', icon: Mail },
          ]
        },
        { id: 'analytics', label: 'التحليلات والتقارير', icon: BarChart3 },
        { id: 'homepage-content', label: 'إدارة المحتوى', icon: Layout },
        { id: 'audit-logs', label: 'سجل الأنشطة', icon: History },
        { id: 'demo-requests', label: 'Demo Requests', icon: Users },
        { id: 'public-submissions', label: 'الاختبارات العامة', icon: FileText },
      ];
    }

    if (user?.role === 'COMPANY_ADMIN') {
      return [
        { id: 'dashboard', label: 'لوحة التحكم', icon: BarChart3 },
        { id: 'employees', label: 'الموظفين', icon: Users },
        { id: 'departments', label: 'الأقسام', icon: FolderTree },
        { id: 'course-assignment', label: 'Course Assignment', icon: BookOpen },
        { id: 'exam-assignment', label: 'تخصيص الاختبارات', icon: Send },
        {
          id: 'phishing-campaigns',
          label: 'حملات التصيد الاحتيالي',
          icon: Shield,
          children: [
            { id: 'phishing-dashboard', label: 'لوحة الحملات', icon: Shield },
            { id: 'phishing-request', label: 'طلب حملة جديدة', icon: Send },
          ]
        },
        { id: 'analytics', label: 'التحليلات', icon: BarChart3 },
      ];
    }

    return [
      { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
      { id: 'my-courses', label: 'My Courses', icon: BookOpen },
      { id: 'my-exams', label: 'Assessments', icon: ClipboardCheck },
      { id: 'certificates', label: 'Certificates', icon: FileText },
    ];
  };

  const renderMenuItem = (item: MenuItem, depth: number = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedMenus.includes(item.id);
    const isActive = activePage === item.id || (hasChildren && item.children?.some(child => child.id === activePage));

    if (hasChildren) {
      return (
        <div key={item.id}>
          <button
            onClick={() => toggleMenu(item.id)}
            className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg transition-all ${
              isActive
                ? 'bg-slate-700 text-white'
                : 'text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
            style={{ paddingRight: sidebarOpen ? `${depth * 1 + 1}rem` : '1rem' }}
          >
            <div className="flex items-center gap-3">
              <item.icon className="h-5 w-5" />
              {sidebarOpen && <span className="font-medium">{item.label}</span>}
            </div>
            {sidebarOpen && (
              isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />
            )}
          </button>
          {sidebarOpen && isExpanded && (
            <div className="mt-1 space-y-1">
              {item.children?.map((child) => renderMenuItem(child, depth + 1))}
            </div>
          )}
        </div>
      );
    }

    return (
      <button
        key={item.id}
        onClick={() => onNavigate(item.id)}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
          activePage === item.id
            ? 'bg-blue-600 text-white'
            : 'text-slate-300 hover:bg-slate-700 hover:text-white'
        }`}
        style={{ paddingRight: sidebarOpen ? `${depth * 1.5 + 1}rem` : '1rem' }}
      >
        <item.icon className="h-5 w-5" />
        {sidebarOpen && <span>{item.label}</span>}
      </button>
    );
  };

  const menuItems = getMenuItems();

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-gradient-to-b from-slate-900 to-slate-800 text-white transition-all duration-300 flex flex-col`}>
        <div className="p-6 flex items-center justify-between border-b border-slate-700">
          {sidebarOpen && (
            <div className="flex items-center gap-3">
              <img src="/icon logo 1 .png" alt="Sinnara" className="h-12 w-12 object-contain" />
              <span className="font-bold text-xl">Sinnara</span>
            </div>
          )}
          {!sidebarOpen && (
            <img src="/icon logo 1 .png" alt="Sinnara" className="h-8 w-8 object-contain" />
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => renderMenuItem(item))}
        </nav>

        <div className="p-4 border-t border-slate-700">
          <div className={`${sidebarOpen ? 'mb-4' : 'mb-2'}`}>
            {sidebarOpen && (
              <div className="px-4 py-3 bg-slate-700 rounded-lg">
                <div className="text-xs text-slate-400 mb-1">Signed in as</div>
                <div className="font-medium truncate">{user?.full_name}</div>
                <div className="text-xs text-slate-400">{user?.role.replace('_', ' ')}</div>
              </div>
            )}
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
          >
            <LogOut className="h-5 w-5" />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="bg-white border-b border-slate-200 sticky top-0 z-30 px-8 py-4 flex items-center justify-between">
          <div className="text-sm text-slate-600">
            {user?.role === 'EMPLOYEE' ? 'Employee Portal' : user?.role === 'COMPANY_ADMIN' ? 'Company Admin Panel' : 'Platform Admin Panel'}
          </div>
          <NotificationBell onNavigate={onNavigate} />
        </div>
        <div className="max-w-7xl mx-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
};
