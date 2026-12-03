import React, { useState, useEffect, Suspense } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { OfflineIndicator } from './components/OfflineIndicator';

// Lazy-loaded tabs & heavy modals for fast mobile first paint
const ContractManager = React.lazy(() => import('./components/ContractManager').then(m => ({ default: m.ContractManager })));
const ContractDocument = React.lazy(() => import('./components/ContractDocument').then(m => ({ default: m.ContractDocument })));
const GoogleSheetSyncView = React.lazy(() => import('./components/GoogleSheetSyncView').then(m => ({ default: m.GoogleSheetSyncView })));
const FleetManager = React.lazy(() => import('./components/FleetManager').then(m => ({ default: m.FleetManager })));
const CustomerCRM = React.lazy(() => import('./components/CustomerCRM').then(m => ({ default: m.CustomerCRM })));
const SmartBookingPortal = React.lazy(() => import('./components/SmartBookingPortal').then(m => ({ default: m.SmartBookingPortal })));
const RentalCalculator = React.lazy(() => import('./components/RentalCalculator').then(m => ({ default: m.RentalCalculator })));
const InvoiceModal = React.lazy(() => import('./components/InvoiceModal').then(m => ({ default: m.InvoiceModal })));

const NewContractModal = React.lazy(() => import('./components/modals/NewContractModal').then(m => ({ default: m.NewContractModal })));
const CloseContractModal = React.lazy(() => import('./components/modals/CloseContractModal').then(m => ({ default: m.CloseContractModal })));
const RenewContractModal = React.lazy(() => import('./components/modals/RenewContractModal').then(m => ({ default: m.RenewContractModal })));
const UpdateOdometerModal = React.lazy(() => import('./components/modals/UpdateOdometerModal').then(m => ({ default: m.UpdateOdometerModal })));
const NewTransactionModal = React.lazy(() => import('./components/modals/NewTransactionModal').then(m => ({ default: m.NewTransactionModal })));
const NewCarModal = React.lazy(() => import('./components/modals/NewCarModal').then(m => ({ default: m.NewCarModal })));
const NewCustomerModal = React.lazy(() => import('./components/modals/NewCustomerModal').then(m => ({ default: m.NewCustomerModal })));

import { Car, Customer, Contract, Invoice } from './types';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { printElementCleanly } from './utils/pdfExport';

const MainContent: React.FC = () => {
  const { activeTab, setActiveTab, toast, showToast, generateInvoiceForContract, contracts, invoices, company, updateCompanyInfo } = useApp();

  // Modal states
  const [isNewContractOpen, setIsNewContractOpen] = useState(false);
  const [isCloseContractOpen, setIsCloseContractOpen] = useState(false);
  const [isRenewContractOpen, setIsRenewContractOpen] = useState(false);
  const [isOdometerModalOpen, setIsOdometerModalOpen] = useState(false);
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [isNewCarModalOpen, setIsNewCarModalOpen] = useState(false);
  const [isNewCustomerModalOpen, setIsNewCustomerModalOpen] = useState(false);

  // Selected entities for modals
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  
  // Viewing full printable contract
  const [viewingContract, setViewingContract] = useState<Contract | null>(null);

  // Handlers
  const handleOpenNewContract = (car?: Car, customer?: Customer) => {
    setSelectedCar(car || null);
    setSelectedCustomer(customer || null);
    setIsNewContractOpen(true);
  };

  const handleOpenCloseContract = (contract: Contract) => {
    setSelectedContract(contract);
    setIsCloseContractOpen(true);
  };

  const handleOpenRenewContract = (contract: Contract) => {
    setSelectedContract(contract);
    setIsRenewContractOpen(true);
  };

  const handleOpenOdometerModal = (car: Car) => {
    setSelectedCar(car);
    setIsOdometerModalOpen(true);
  };

  const handleOpenInvoiceForContract = (contract: Contract) => {
    const inv = generateInvoiceForContract(contract);
    setSelectedInvoice(inv);
  };

  // Direct deep link support (?contract=... or ?invoice=... &download=pdf) from WhatsApp wa.me links
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const urlParams = new URLSearchParams(window.location.search);
    const contractParam = urlParams.get('contract') || urlParams.get('contractNumber') || urlParams.get('contractId');
    const invoiceParam = urlParams.get('invoice') || urlParams.get('invoiceNumber') || urlParams.get('invoiceId');
    const autoDownload = urlParams.get('download') === 'pdf';

    if (contractParam && contracts.length > 0) {
      const match = contracts.find(
        (c) => c.contractNumber.toLowerCase() === contractParam.toLowerCase() || c.id === contractParam
      );
      if (match) {
        setViewingContract(match);
        if (autoDownload) {
          showToast(`تم فتح العقد الرسمي ${match.contractNumber} بنجاح`, 'info');
        }
      }
    } else if (invoiceParam && invoices.length > 0) {
      const match = invoices.find(
        (inv) => inv.invoiceNumber.toLowerCase() === invoiceParam.toLowerCase() || inv.id === invoiceParam
      );
      if (match) {
        setSelectedInvoice(match);
        if (autoDownload) {
          showToast(`تم فتح الفاتورة الرسمية ${match.invoiceNumber} بنجاح`, 'info');
        }
      }
    }
  }, [contracts, invoices, showToast]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-amber-500 selection:text-slate-950">
      
      {/* Navigation Bar */}
      <div className="no-print">
        <Navbar onOpenNewContract={() => handleOpenNewContract()} />
      </div>

      {/* Main Dynamic View */}
      <main className="flex-1 px-4 sm:px-6 lg:px-8 pt-6 pb-16 no-print">
        <Suspense fallback={<div className="py-16 text-center text-sm text-amber-400 font-bold">جاري تحميل القسم...</div>}>
        {activeTab === 'dashboard' && (
          <DashboardView
            onNavigateToSheet={() => setActiveTab('sheet')}
            onNavigateToContracts={() => setActiveTab('contracts')}
            onOpenNewContract={() => handleOpenNewContract()}
            onSelectContractForView={(contract) => setViewingContract(contract)}
            onOpenInvoiceModal={(invoice) => setSelectedInvoice(invoice)}
          />
        )}

        {activeTab === 'contracts' && (
          <ContractManager
            onSelectContractForView={(contract) => setViewingContract(contract)}
            onOpenNewContract={() => handleOpenNewContract()}
            onOpenCloseModal={handleOpenCloseContract}
            onOpenRenewModal={handleOpenRenewContract}
            onOpenInvoiceModal={(invoice) => setSelectedInvoice(invoice)}
          />
        )}

        {activeTab === 'sheet' && (
          <GoogleSheetSyncView
            onOpenNewTransactionModal={() => setIsTransactionModalOpen(true)}
            onOpenContract={(contractId) => {
              // Switch tab to contracts or open contract directly
              setActiveTab('contracts');
            }}
            onOpenInvoiceModal={(invoice) => setSelectedInvoice(invoice)}
          />
        )}

        {activeTab === 'fleet' && (
          <FleetManager
            onOpenNewCarModal={() => setIsNewCarModalOpen(true)}
            onOpenOdometerModal={handleOpenOdometerModal}
            onOpenNewContractForCar={(car) => handleOpenNewContract(car)}
          />
        )}

        {activeTab === 'crm' && (
          <CustomerCRM
            onOpenNewCustomerModal={() => setIsNewCustomerModalOpen(true)}
            onOpenNewContractForCustomer={(customer) => handleOpenNewContract(undefined, customer)}
            onOpenInvoiceModal={(invoice) => setSelectedInvoice(invoice)}
          />
        )}

        {activeTab === 'bookings' && <SmartBookingPortal />}

        {activeTab === 'calculator' && <RentalCalculator />}

        {activeTab === 'settings' && (
          <div className="max-w-4xl mx-auto bg-slate-900 border border-amber-500/20 rounded-2xl p-6 space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-amber-400">إعدادات الشركة وبنود العقد القانوني الرسمي</h2>
              <p className="text-sm text-slate-400 mt-1">أي تعديل هنا ينعكس فوراً في عقود الإيجار المطبوعة والفواتير والشريط العلوي ويُحفظ سحابياً.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">اسم الشركة / المعرض</label>
                <input type="text" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white" value={company.name} onChange={e => updateCompanyInfo({ name: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">اسم الممثل القانوني (الطرف الأول بالعقد)</label>
                <input type="text" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white" value={company.representativeName} onChange={e => updateCompanyInfo({ representativeName: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">صفة الممثل القانوني</label>
                <input type="text" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white" value={company.representativeTitle} onChange={e => updateCompanyInfo({ representativeTitle: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">الرقم القومي للممثل القانوني</label>
                <input type="text" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white font-mono" value={company.representativeNationalId} onChange={e => updateCompanyInfo({ representativeNationalId: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">رقم السجل التجاري (س.ت)</label>
                <input type="text" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white font-mono" value={company.commercialRecord} onChange={e => updateCompanyInfo({ commercialRecord: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">رقم البطاقة الضريبية (ب.ض)</label>
                <input type="text" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white font-mono" value={company.taxCard} onChange={e => updateCompanyInfo({ taxCard: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">المحكمة المختصة بالنزاعات</label>
                <input type="text" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white" value={company.courtJurisdiction} onChange={e => updateCompanyInfo({ courtJurisdiction: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">الكيلومترات المسموحة يومياً</label>
                <input type="number" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white font-mono" value={company.dailyKmAllowance} onChange={e => updateCompanyInfo({ dailyKmAllowance: Number(e.target.value) || 120 })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">هاتف الشركة الأساسي</label>
                <input type="text" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white font-mono" value={company.phone} onChange={e => updateCompanyInfo({ phone: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">هاتف المكتب</label>
                <input type="text" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white font-mono" value={company.officePhone} onChange={e => updateCompanyInfo({ officePhone: e.target.value })} />
              </div>
            </div>
            <button
              onClick={() => {
                updateCompanyInfo({});
                showToast('تم حفظ وتزامن البيانات القانونية للعقود والفواتير بنجاح ✅', 'success');
              }}
              className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition"
            >
              حفظ الإعدادات القانونية
            </button>
          </div>
        )}
        </Suspense>
      </main>

      <Suspense fallback={null}>

      {/* Contract Printable Viewer Modal (Full Screen with direct Print) */}
      {viewingContract && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/90 backdrop-blur-md p-4 sm:p-6 flex flex-col items-center">
          <div className="w-full max-w-5xl space-y-4 my-auto">
            
            {/* Top Toolbar */}
            <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-4 flex items-center justify-between no-print shadow-2xl">
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-white">معاينة العقد الرسمي المعتمد:</span>
                <span className="font-mono text-amber-400 font-black">{viewingContract.contractNumber}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenInvoiceForContract(viewingContract)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 font-bold text-xs shadow transition-all"
                >
                  عرض فاتورة العميل
                </button>
                <button
                  onClick={() => printElementCleanly('official-contract-print')}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all hover:scale-105"
                >
                  طباعة العقد (A4)
                </button>
                <button
                  onClick={() => setViewingContract(null)}
                  className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* The 1:1 Contract Document */}
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden text-slate-950 p-2 sm:p-4">
              <ContractDocument
                contract={viewingContract}
                onOpenInvoiceModal={(contract) => handleOpenInvoiceForContract(contract)}
                onBack={() => setViewingContract(null)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Invoice Modal (Print / PDF / WhatsApp PDF) */}
      <InvoiceModal
        invoice={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
      />

      {/* Modals */}
      <NewContractModal
        isOpen={isNewContractOpen}
        onClose={() => {
          setIsNewContractOpen(false);
          setSelectedCar(null);
          setSelectedCustomer(null);
        }}
        preSelectedCar={selectedCar}
        preSelectedCustomer={selectedCustomer}
      />

      <CloseContractModal
        isOpen={isCloseContractOpen}
        onClose={() => {
          setIsCloseContractOpen(false);
          setSelectedContract(null);
        }}
        contract={selectedContract}
      />

      <RenewContractModal
        isOpen={isRenewContractOpen}
        onClose={() => {
          setIsRenewContractOpen(false);
          setSelectedContract(null);
        }}
        contract={selectedContract}
      />

      <UpdateOdometerModal
        isOpen={isOdometerModalOpen}
        onClose={() => {
          setIsOdometerModalOpen(false);
          setSelectedCar(null);
        }}
        car={selectedCar}
      />

      <NewTransactionModal
        isOpen={isTransactionModalOpen}
        onClose={() => setIsTransactionModalOpen(false)}
      />

      <NewCarModal
        isOpen={isNewCarModalOpen}
        onClose={() => setIsNewCarModalOpen(false)}
      />

      <NewCustomerModal
        isOpen={isNewCustomerModalOpen}
        onClose={() => setIsNewCustomerModalOpen(false)}
      />
      </Suspense>

      {/* PWA Offline Network Banner */}
      <OfflineIndicator />

      {/* Global Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-md bg-slate-900 border border-amber-500/40 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 animate-slide-up no-print">
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : toast.type === 'error' ? (
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
          )}
          <span className="text-xs sm:text-sm font-semibold">{toast.message}</span>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-6 text-center text-xs text-slate-500 no-print">
        <p>{company.name} © {new Date().getFullYear()} — نظام الإدارة وعقود التأجير الرسمية ومزامنة شيت الحسابات</p>
      </footer>

    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
