import React, { useState, useEffect } from 'react';

export default function Ingestion({ onActionTriggered, triggerReload }) {
  const [accounts, setAccounts] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Link Bank Modal State
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [selectedBank, setSelectedBank] = useState('Citibank Wealth');
  const [username, setUsername] = useState('alex_rivera');
  const [password, setPassword] = useState('••••••••');
  const [linking, setLinking] = useState(false);

  // Manual Transaction Form State
  const [txName, setTxName] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState('Dining');
  const [txAccountId, setTxAccountId] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // UPI SMS Sync Toggle
  const [upiEnabled, setUpiEnabled] = useState(true);

  // OCR Upload States
  const [ocrUploading, setOcrUploading] = useState(false);
  const [ocrSuccess, setOcrSuccess] = useState('');

  const fetchIngestionData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      const [summaryRes, docsRes] = await Promise.all([
        fetch('http://localhost:8000/api/dashboard/summary', { headers }),
        fetch('http://localhost:8000/api/ingestion/documents', { headers })
      ]);

      if (!summaryRes.ok || !docsRes.ok) {
        throw new Error('Failed to load ingestion resources');
      }

      const summaryData = await summaryRes.json();
      const docsData = await docsRes.json();

      setAccounts(summaryData.accounts);
      setDocuments(docsData);
      
      // Auto select first account for manual entry
      if (summaryData.accounts && summaryData.accounts.length > 0 && !txAccountId) {
        setTxAccountId(summaryData.accounts[0].id);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIngestionData();
  }, [triggerReload]);

  const handleLinkBankSubmit = async (e) => {
    e.preventDefault();
    setLinking(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/ingestion/link-bank', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          institution_name: selectedBank,
          username,
          password
        })
      });

      if (!response.ok) throw new Error('Bank connection failed');
      
      setShowLinkModal(false);
      onActionTriggered(); // Reload global stats
    } catch (err) {
      alert(err.message);
    } finally {
      setLinking(false);
    }
  };

  const handleManualEntrySubmit = async (e) => {
    e.preventDefault();
    if (!txName || !txAmount || !txAccountId) {
      alert('Please fill out all fields');
      return;
    }
    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/ingestion/manual-entry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: txName,
          amount: parseFloat(txAmount),
          category: txCategory,
          account_id: parseInt(txAccountId)
        })
      });

      if (!response.ok) throw new Error('Failed to log expense');

      setSubmitSuccess(true);
      setTxName('');
      setTxAmount('');
      setTimeout(() => {
        setSubmitSuccess(false);
        onActionTriggered(); // Trigger global update
      }, 2000);
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFileUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    setOcrUploading(true);
    setOcrSuccess('');

    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('file', file);
      formData.append('doc_type', type);

      const response = await fetch('http://localhost:8000/api/ingestion/upload-doc', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (!response.ok) throw new Error('File processing failed');

      setOcrSuccess(`Successfully processed: ${file.name}`);
      setTimeout(() => {
        setOcrSuccess('');
        onActionTriggered(); // Trigger global reload
      }, 2000);
    } catch (err) {
      alert(err.message);
    } finally {
      setOcrUploading(false);
    }
  };

  const handleToggleUpi = async () => {
    const newStatus = !upiEnabled;
    setUpiEnabled(newStatus);
    try {
      const token = localStorage.getItem('token');
      await fetch('http://localhost:8000/api/ingestion/toggle-upi', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-secondary font-bold font-headline-md animate-pulse">Loading ingestion pipelines...</div>
      </div>
    );
  }

  return (
    <div className="space-y-lg text-left relative">
      {/* Header Banner */}
      <section className="relative w-full h-48 rounded-xl overflow-hidden mb-xl bg-primary-container flex items-center px-xl shadow-lg">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]"></div>
        <div className="relative z-10 flex flex-col gap-xs max-w-2xl text-white">
          <h3 className="font-display-lg text-display-lg text-left">Intelligence starts with Data.</h3>
          <p className="font-body-lg text-body-lg text-on-primary-container text-left">
            Unified ingestion core for banking institutions, scanned documents, and real-time UPI SMS.
          </p>
        </div>
      </section>

      {/* Bento Grid */}
      <div className="grid grid-cols-12 gap-lg">
        {/* Linked Accounts */}
        <div className="col-span-12 lg:col-span-8 space-y-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-sm">
              <span className="material-symbols-outlined text-secondary">account_balance</span>
              <h4 className="font-headline-md text-headline-md font-bold">Linked Accounts</h4>
            </div>
            <button onClick={fetchIngestionData} className="text-secondary font-label-md text-label-md flex items-center gap-xs hover:underline">
              Refresh All <span className="material-symbols-outlined text-[18px]">sync</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
            {accounts.map((acc) => (
              <div key={acc.id} className="glass-panel p-lg rounded-xl flex flex-col gap-md hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-md">
                    <div className="w-12 h-12 bg-surface-container-high rounded-lg flex items-center justify-center">
                      <span className="material-symbols-outlined text-primary">
                        {acc.type === 'credit_card' ? 'credit_card' : 'account_balance_wallet'}
                      </span>
                    </div>
                    <div>
                      <p className="font-label-md text-label-md font-bold text-primary">{acc.name}</p>
                      <p className="font-body-sm text-body-sm text-outline">
                        {acc.type === 'upi' ? 'SMS Sync Connected' : 'Plaid Connected'}
                      </p>
                    </div>
                  </div>
                  <span className={`flex items-center gap-xs px-sm py-xs rounded-full font-label-md text-[10px] uppercase font-bold ${
                    acc.status === 'Active' ? 'bg-secondary/10 text-secondary' : 'bg-tertiary-fixed-dim/20 text-on-tertiary-container animate-pulse'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${acc.status === 'Active' ? 'bg-secondary' : 'bg-on-tertiary-container'}`}></span>
                    {acc.status}
                  </span>
                </div>
                <div className="mt-auto flex items-end justify-between">
                  <div>
                    <p className="font-body-sm text-[11px] text-outline uppercase tracking-wider">Balance</p>
                    <p className="font-tabular-nums text-tabular-nums text-on-surface font-bold">
                      ${acc.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <span className="text-[12px] text-outline font-label-md">Sync: {acc.last_synced}</span>
                </div>
              </div>
            ))}

            {/* Placeholders bank connection */}
            <div 
              onClick={() => setShowLinkModal(true)}
              className="border-2 border-dashed border-outline-variant p-lg rounded-xl flex flex-col items-center justify-center gap-sm cursor-pointer hover:border-secondary hover:bg-surface-container-low transition-all min-h-[145px]"
            >
              <span className="material-symbols-outlined text-outline text-3xl">add_circle</span>
              <p className="font-label-md text-label-md text-outline font-semibold">Connect New Financial Institution</p>
            </div>
          </div>
        </div>

        {/* Indian UPI Market */}
        <div className="col-span-12 lg:col-span-4 glass-panel p-lg rounded-xl border-secondary-container bg-surface-container-low/30 overflow-hidden relative group flex flex-col justify-between">
          <div className="absolute -right-12 -top-12 w-32 h-32 bg-secondary/5 rounded-full blur-3xl group-hover:bg-secondary/10 transition-colors"></div>
          <div>
            <div className="flex items-center gap-sm mb-lg relative z-10">
              <div className="w-8 h-8 rounded-lg bg-secondary text-on-secondary flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>payments</span>
              </div>
              <h4 className="font-headline-md text-headline-md font-bold">Indian UPI Market</h4>
            </div>

            <div className="space-y-md relative z-10">
              <div className="p-md bg-surface-container-lowest rounded-lg border border-outline-variant/30 flex items-center justify-between">
                <div className="flex items-center gap-md">
                  <span className="material-symbols-outlined text-secondary">qr_code_2</span>
                  <div>
                    <p className="font-label-md text-label-md font-bold">UPI / GPay Sync</p>
                    <p className="font-body-sm text-[12px] text-outline">Auto parsing financial SMS alerts</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={upiEnabled} 
                    onChange={handleToggleUpi} 
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-outline-variant peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary"></div>
                </label>
              </div>

              {upiEnabled && (
                <div className="p-md bg-surface-container-lowest rounded-lg border border-outline-variant/30">
                  <p className="font-body-sm text-[12px] text-outline mb-xs uppercase tracking-widest font-semibold">Active Parse Activity</p>
                  <div className="space-y-sm">
                    <div className="flex justify-between items-center text-sm">
                      <span className="font-body-sm text-on-surface">Zomato Dinner</span>
                      <span className="font-tabular-nums text-error font-bold">₹ -420.00</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="font-body-sm text-on-surface">Airtel Recharge</span>
                      <span className="font-tabular-nums text-error font-bold">₹ -799.00</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <button className="w-full mt-lg py-md border border-secondary text-secondary rounded-xl font-label-md text-label-md hover:bg-secondary hover:text-on-secondary transition-all flex items-center justify-center gap-xs font-bold">
            <span className="material-symbols-outlined">file_download</span>
            Export Indian Tax Summary
          </button>
        </div>

        {/* Document OCR Upload */}
        <div className="col-span-12 lg:col-span-7 space-y-lg">
          <div className="flex items-center gap-sm">
            <span className="material-symbols-outlined text-secondary">cloud_upload</span>
            <h4 className="font-headline-md text-headline-md font-bold">Document Upload</h4>
          </div>

          {ocrSuccess && (
            <div className="p-md bg-secondary/10 text-secondary border border-secondary/20 rounded-lg text-sm font-semibold">
              {ocrSuccess}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
            {/* Receipt Scan Dropzone */}
            <label className="glass-panel p-lg rounded-xl border-dashed border-2 hover:border-secondary transition-colors cursor-pointer group flex flex-col items-center text-center py-xl relative">
              <input 
                type="file" 
                accept="application/pdf,image/*" 
                onChange={(e) => handleFileUpload(e, 'receipt')} 
                className="hidden" 
              />
              <div className="w-16 h-16 bg-surface-container-high rounded-full flex items-center justify-center mb-md group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-3xl text-secondary">receipt_long</span>
              </div>
              <h5 className="font-label-md text-label-md font-bold mb-xs">OCR Receipt Scan</h5>
              <p className="font-body-sm text-body-sm text-outline px-md">
                {ocrUploading ? 'Processing receipt...' : 'Upload PDF/JPG. AI extracts merchant details & expenses.'}
              </p>
            </label>

            {/* Statement Upload Dropzone */}
            <label className="glass-panel p-lg rounded-xl border-dashed border-2 hover:border-secondary transition-colors cursor-pointer group flex flex-col items-center text-center py-xl">
              <input 
                type="file" 
                accept=".csv,.xlsx" 
                onChange={(e) => handleFileUpload(e, 'statement')} 
                className="hidden" 
              />
              <div className="w-16 h-16 bg-surface-container-high rounded-full flex items-center justify-center mb-md group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-3xl text-secondary">table_chart</span>
              </div>
              <h5 className="font-label-md text-label-md font-bold mb-xs">CSV / Excel Statements</h5>
              <p className="font-body-sm text-body-sm text-outline px-md">
                Batch import historical ledger files or bank statements directly.
              </p>
            </label>
          </div>

          {/* Uploads Processing Queue */}
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant overflow-hidden">
            <div className="px-lg py-md border-b border-outline-variant bg-surface-container-low/50">
              <h5 className="font-label-md text-label-md font-bold uppercase tracking-widest text-outline">Processing Queue</h5>
            </div>
            <table className="w-full text-left">
              <thead className="bg-surface-container-low/30 border-b border-outline-variant font-label-md text-label-md text-outline">
                <tr>
                  <th className="px-lg py-md">Document Name</th>
                  <th className="px-lg py-md">Size</th>
                  <th className="px-lg py-md">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant text-sm">
                {documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-surface-container-low transition-colors">
                    <td className="px-lg py-md flex items-center gap-sm font-medium">
                      <span className="material-symbols-outlined text-error">
                        {doc.name.endsWith('.pdf') ? 'picture_as_pdf' : 'description'}
                      </span>
                      {doc.name}
                    </td>
                    <td className="px-lg py-md font-tabular-nums text-outline">{doc.size}</td>
                    <td className="px-lg py-md">
                      <span className={`px-sm py-1 rounded-full text-[12px] font-bold ${
                        doc.status === 'Processed' ? 'bg-secondary/10 text-secondary' : 'bg-tertiary-fixed-dim/20 text-on-tertiary-container'
                      }`}>
                        {doc.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Manual Expense Logger */}
        <div className="col-span-12 lg:col-span-5">
          <div className="glass-panel p-lg rounded-xl ai-glow border-on-tertiary-container/10">
            <div className="flex items-center gap-sm mb-lg">
              <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-white">edit_note</span>
              </div>
              <div>
                <h4 className="font-headline-md text-headline-md font-bold">Manual Entry</h4>
                <p className="font-body-sm text-[12px] text-outline">Quick log for cash or unlinked accounts</p>
              </div>
            </div>

            <form onSubmit={handleManualEntrySubmit} className="space-y-md">
              <div className="space-y-xs">
                <label className="font-label-md text-label-md uppercase text-outline font-semibold">Transaction Name</label>
                <input 
                  type="text" 
                  value={txName}
                  onChange={(e) => setTxName(e.target.value)}
                  className="w-full bg-surface-bright border border-outline-variant rounded-lg p-md focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition-all outline-none" 
                  placeholder="e.g. Coffee at Blue Tokai" 
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-md">
                <div className="space-y-xs">
                  <label className="font-label-md text-label-md uppercase text-outline font-semibold">Amount</label>
                  <div className="relative">
                    <span className="absolute left-md top-1/2 -translate-y-1/2 text-outline">$</span>
                    <input 
                      type="number" 
                      value={txAmount}
                      onChange={(e) => setTxAmount(e.target.value)}
                      className="w-full bg-surface-bright border border-outline-variant rounded-lg p-md pl-xl focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition-all outline-none font-tabular-nums" 
                      placeholder="0.00" 
                      step="0.01"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-xs">
                  <label className="font-label-md text-label-md uppercase text-outline font-semibold">Category</label>
                  <select 
                    value={txCategory}
                    onChange={(e) => setTxCategory(e.target.value)}
                    className="w-full bg-surface-bright border border-outline-variant rounded-lg p-md focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition-all outline-none"
                  >
                    <option value="Dining">Dining</option>
                    <option value="Transport">Transport</option>
                    <option value="Investment">Investment</option>
                    <option value="Utilities">Utilities</option>
                    <option value="Lifestyle">Lifestyle</option>
                  </select>
                </div>
              </div>

              <div className="space-y-xs">
                <label className="font-label-md text-label-md uppercase text-outline font-semibold">Account / Wallet</label>
                <select 
                  value={txAccountId}
                  onChange={(e) => setTxAccountId(e.target.value)}
                  className="w-full bg-surface-bright border border-outline-variant rounded-lg p-md focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition-all outline-none"
                >
                  {accounts.map(acc => (
                    <option key={acc.id} value={acc.id}>{acc.name} (${acc.balance})</option>
                  ))}
                </select>
              </div>

              <div className="pt-md">
                <button 
                  type="submit" 
                  disabled={submitting || submitSuccess}
                  className={`w-full py-md rounded-xl font-label-md text-label-md font-bold shadow-md active:scale-95 transition-all flex items-center justify-center gap-xs ${
                    submitSuccess ? 'bg-emerald-600 text-white' : 'bg-secondary hover:opacity-90 text-on-secondary'
                  }`}
                >
                  {submitSuccess ? (
                    <>
                      <span className="material-symbols-outlined">check_circle</span>
                      Transaction Logged
                    </>
                  ) : submitting ? (
                    'Logging...'
                  ) : (
                    <>
                      <span className="material-symbols-outlined">save</span>
                      Log Transaction
                    </>
                  )}
                </button>
              </div>
            </form>

            <div className="mt-xl p-md rounded-lg bg-tertiary-container/5 border border-on-tertiary-container/10 flex items-start gap-md">
              <span className="material-symbols-outlined text-on-tertiary-container mt-1">auto_awesome</span>
              <p className="font-body-sm text-body-sm text-on-tertiary-container">
                <strong>AI Core Tip:</strong> Logging manual entries keeps your core twin accurate. link institutional accounts for seamless automation.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mock Bank Connection Plaid Modal */}
      {showLinkModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] backdrop-blur-sm">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl max-w-md w-full p-xl shadow-2xl relative">
            <header className="mb-lg flex justify-between items-center">
              <h3 className="font-headline-md text-headline-md font-bold text-primary">Connect Financial Core</h3>
              <button onClick={() => setShowLinkModal(false)} className="material-symbols-outlined text-outline hover:text-primary transition-colors">
                close
              </button>
            </header>

            <form onSubmit={handleLinkBankSubmit} className="space-y-md">
              <div className="space-y-xs">
                <label className="font-label-md text-label-md uppercase text-outline font-semibold">Select Institution</label>
                <select 
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full bg-surface-bright border border-outline-variant rounded-lg p-md focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition-all outline-none"
                >
                  <option value="Citibank Wealth Account">Citibank Wealth Account</option>
                  <option value="HSBC Premier Services">HSBC Premier Services</option>
                  <option value="ICICI Direct Portfolio">ICICI Direct Portfolio</option>
                  <option value="Chase Premium Checking">Chase Premium Checking</option>
                </select>
              </div>

              <div className="space-y-xs">
                <label className="font-label-md text-label-md uppercase text-outline font-semibold">Username / Customer ID</label>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-surface-bright border border-outline-variant rounded-lg p-md focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition-all outline-none" 
                  required
                />
              </div>

              <div className="space-y-xs">
                <label className="font-label-md text-label-md uppercase text-outline font-semibold">Credentials / passcode</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-surface-bright border border-outline-variant rounded-lg p-md focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition-all outline-none" 
                  required
                />
              </div>

              <div className="bg-secondary/5 border border-secondary/15 rounded-lg p-sm flex items-center gap-xs text-[12px] text-secondary">
                <span className="material-symbols-outlined text-[16px]">lock</span>
                <span>End-to-End encrypted via Plaid link protocol</span>
              </div>

              <button 
                type="submit" 
                disabled={linking}
                className="w-full bg-secondary hover:opacity-90 text-white font-bold py-md rounded-xl shadow-lg transition-all active:scale-[0.98]"
              >
                {linking ? 'Establishing sync...' : 'Verify & Link Core'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
