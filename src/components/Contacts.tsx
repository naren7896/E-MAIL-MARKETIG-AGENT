import React from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  UserPlus, 
  FileSpreadsheet, 
  Trash2, 
  Upload, 
  Search, 
  Check, 
  AlertCircle,
  Tag,
  Download
} from 'lucide-react';
import { EmailContact } from '../types';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.02
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: {
      type: "spring",
      stiffness: 110,
      damping: 15
    }
  }
};

interface ContactsProps {
  contacts: EmailContact[];
  onAddContact: (contact: Omit<EmailContact, 'id' | 'createdAt'>) => void;
  onBulkAddContacts: (contacts: Omit<EmailContact, 'id' | 'createdAt'>[]) => void;
  onDeleteContact: (id: string) => void;
}

export default function Contacts({ 
  contacts, 
  onAddContact, 
  onBulkAddContacts, 
  onDeleteContact 
}: ContactsProps) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [tagFilter, setTagFilter] = React.useState('all');

  // Manual addition form states
  const [newName, setNewName] = React.useState('');
  const [newEmail, setNewEmail] = React.useState('');
  const [newTagsString, setNewTagsString] = React.useState('');
  const [showAddForm, setShowAddForm] = React.useState(false);

  // CSV Drag and Drop states
  const [dragActive, setDragActive] = React.useState(false);
  const [csvError, setCsvError] = React.useState('');
  const [csvSuccess, setCsvSuccess] = React.useState('');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Filter contacts
  const filteredContacts = contacts.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTag = tagFilter === 'all' || c.tags.includes(tagFilter);
    return matchesSearch && matchesTag;
  });

  // Unique list of tags for filtering
  const allTags = Array.from(new Set(contacts.flatMap(c => c.tags)));

  // Handle Manual Add
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newEmail) {
      alert('Please enter a name and email');
      return;
    }
    const tags = newTagsString
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t !== '');

    onAddContact({
      name: newName,
      email: newEmail,
      tags,
      status: 'subscribed'
    });

    setNewName('');
    setNewEmail('');
    setNewTagsString('');
    setShowAddForm(false);
  };

  // CSV Drag/Drop Event Handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      parseCSVFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      parseCSVFile(e.target.files[0]);
    }
  };

  // Parsing CSV client-side
  const parseCSVFile = (file: File) => {
    setCsvError('');
    setCsvSuccess('');

    if (file.type !== "text/csv" && !file.name.endsWith('.csv')) {
      setCsvError('Please select a valid CSV spreadsheet file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (!text) {
        setCsvError('Unable to read CSV data.');
        return;
      }

      try {
        const lines = text.split('\n').map(l => l.trim()).filter(l => l !== '');
        if (lines.length <= 1) {
          setCsvError('The CSV file appears to be empty or lacks header rows.');
          return;
        }

        // Header mapping
        const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
        const emailIdx = headers.indexOf('email');
        const nameIdx = headers.indexOf('name');
        const tagsIdx = headers.indexOf('tags');

        if (emailIdx === -1) {
          setCsvError('CSV requires an "email" header column to match subscribers.');
          return;
        }

        const newContactsList: Omit<EmailContact, 'id' | 'createdAt'>[] = [];

        for (let i = 1; i < lines.length; i++) {
          const cells = lines[i].split(',').map(c => c.trim().replace(/^["']|["']$/g, ''));
          const emailVal = cells[emailIdx];
          
          if (!emailVal || !emailVal.includes('@')) continue; // Skip malformed emails
          
          const nameVal = nameIdx !== -1 ? (cells[nameIdx] || 'Subscriber') : 'Subscriber';
          const tagsVal = tagsIdx !== -1 && cells[tagsIdx] 
            ? cells[tagsIdx].split(';').map(t => t.trim().toLowerCase()) 
            : ['csv_upload'];

          newContactsList.push({
            name: nameVal,
            email: emailVal,
            tags: tagsVal,
            status: 'subscribed'
          });
        }

        if (newContactsList.length === 0) {
          setCsvError('No valid contacts found in the CSV rows.');
          return;
        }

        onBulkAddContacts(newContactsList);
        setCsvSuccess(`Successfully synchronized ${newContactsList.length} contacts to your cloud mailing lists!`);
      } catch (err) {
        console.error('CSV Parsing failed:', err);
        setCsvError('CSV layout parsing failed. Check header spacing.');
      }
    };
    reader.readAsText(file);
  };

  // Helper download template
  const downloadTemplate = () => {
    const csvContent = "data:text/csv;charset=utf-8,name,email,tags\nJane Doe,jane@example.com,vip;summer\nJohn Smith,john@example.com,lead;autumn";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "maileo_subscribers_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex-1 overflow-y-auto p-6 md:p-8" 
      id="contacts-container"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 tracking-tight">Contacts</h1>
          <p className="text-slate-500 mt-1 text-sm">Organize and segment your mailing lists. Upload CSV files or add leads manually.</p>
        </div>
        <div className="flex gap-3">
          <button 
            id="toggle-add-contact-form-btn"
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold text-sm rounded-xl transition-all shadow-xs"
          >
            <UserPlus className="h-4 w-4" />
            <span>Add Contact</span>
          </button>
          <button 
            id="download-csv-template-btn"
            onClick={downloadTemplate}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors font-mono"
          >
            <Download className="h-4 w-4" />
            <span>CSV Template</span>
          </button>
        </div>
      </motion.div>

      {/* Manual Addition Form Container */}
      {showAddForm && (
        <form 
          onSubmit={handleManualSubmit}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm mb-8 animate-fadeIn max-w-2xl"
          id="manual-contact-form"
        >
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-50">
            <h2 className="text-md font-bold text-slate-800">New Subscriber Form</h2>
            <button type="button" onClick={() => setShowAddForm(false)} className="text-xs text-slate-400 hover:text-slate-600 font-semibold">Dismiss</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 text-sm">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-500">Full Name</label>
              <input 
                type="text" 
                placeholder="Sarah Connor"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-500"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-500">Email Address</label>
              <input 
                type="email" 
                placeholder="sarah@skynet.com"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-500"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-500">Tags (comma separated)</label>
              <input 
                type="text" 
                placeholder="vip, customer"
                value={newTagsString}
                onChange={(e) => setNewTagsString(e.target.value)}
                className="px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-500"
              />
            </div>
          </div>
          <button 
            type="submit"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-md transition-colors"
          >
            Add Subscriber
          </button>
        </form>
      )}

      {/* CSV Spreadsheet Importer Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8" id="contacts-importer-row">
        
        {/* CSV Drag & Drop Upload Panel */}
        <motion.div variants={itemVariants} className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm" id="csv-uploader-card">
          <h2 className="text-lg font-display font-bold text-slate-900 mb-4 flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-slate-400" />
            <span>CSV Batch Lead Import</span>
          </h2>

          <div 
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[160px]
              ${dragActive 
                ? 'border-blue-500 bg-blue-50/10' 
                : 'border-slate-200 hover:border-slate-300 bg-slate-50/30'
              }
            `}
            id="csv-drag-area"
          >
            <input 
              ref={fileInputRef}
              type="file" 
              accept=".csv"
              onChange={handleFileChange}
              className="hidden" 
            />
            <div className="p-3 bg-white border border-slate-100 rounded-xl shadow-xs mb-3 text-slate-500">
              <Upload className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-slate-700">Drag and drop your subscriber CSV here</p>
            <p className="text-xs text-slate-400 mt-1">or click to browse your desktop files</p>
          </div>

          {csvError && (
            <div className="mt-4 p-3 bg-red-50 border border-red-100 text-red-600 text-xs rounded-xl flex items-center gap-2" id="csv-error-indicator">
              <AlertCircle className="h-4 w-4" />
              <span>{csvError}</span>
            </div>
          )}

          {csvSuccess && (
            <div className="mt-4 p-3 bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs rounded-xl flex items-center gap-2" id="csv-success-indicator">
              <Check className="h-4 w-4" />
              <span>{csvSuccess}</span>
            </div>
          )}
        </motion.div>

        {/* List segments/statistics panel */}
        <motion.div variants={itemVariants} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between" id="segments-panel">
          <div>
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-400 mb-4">Mailing Segments</h3>
            <div className="flex flex-col gap-2">
              <button 
                id="filter-tag-all"
                onClick={() => setTagFilter('all')}
                className={`flex items-center justify-between p-3 rounded-xl border text-left text-xs font-semibold transition-all
                  ${tagFilter === 'all' 
                    ? 'border-blue-500 bg-blue-50/20 text-blue-700' 
                    : 'border-slate-100 hover:bg-slate-50 text-slate-600'
                  }
                `}
              >
                <span>All Subscribers</span>
                <span className="font-mono">{contacts.length}</span>
              </button>
              
              {allTags.map((tag) => (
                <button
                  key={tag}
                  id={`filter-tag-${tag}`}
                  onClick={() => setTagFilter(tag)}
                  className={`flex items-center justify-between p-3 rounded-xl border text-left text-xs font-semibold transition-all uppercase
                    ${tagFilter === tag 
                      ? 'border-blue-500 bg-blue-50/20 text-blue-700' 
                      : 'border-slate-100 hover:bg-slate-50 text-slate-600'
                    }
                  `}
                >
                  <div className="flex items-center gap-1.5">
                    <Tag className="h-3 w-3 text-slate-400" />
                    <span>{tag}</span>
                  </div>
                  <span className="font-mono">{contacts.filter(c => c.tags.includes(tag)).length}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-50 pt-4 mt-6">
            <span className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">Target Segment Active</span>
          </div>
        </motion.div>

      </div>

      {/* Main Subscriber Database Table */}
      <motion.div variants={itemVariants} className="bg-white rounded-2xl border border-slate-100 shadow-sm" id="contacts-table-card">
        {/* Table Filters */}
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <h2 className="text-lg font-display font-bold text-slate-900">Database Directory</h2>
          
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              type="text"
              id="search-contacts-table-input"
              placeholder="Search by name, domain, email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:border-blue-500"
            />
          </div>
        </div>

        {/* Database List */}
        {filteredContacts.length === 0 ? (
          <div className="text-center py-16" id="contacts-table-empty">
            <Users className="h-10 w-10 text-slate-300 mx-auto mb-3" />
            <span className="text-sm text-slate-400 block font-medium">No contacts match the active filter criteria.</span>
          </div>
        ) : (
          <div className="overflow-x-auto" id="contacts-table-container">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-mono text-[10px] uppercase tracking-wider bg-slate-50/40">
                  <th className="py-3 px-6 font-medium">Recipient Name</th>
                  <th className="py-3 px-4 font-medium">Email Address</th>
                  <th className="py-3 px-4 font-medium">Segments / Tags</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Created Date</th>
                  <th className="py-3 px-6 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-sm">
                {filteredContacts.map((contact) => (
                  <tr key={contact.id} className="hover:bg-slate-50/30 transition-colors">
                    <td className="py-3.5 px-6 font-semibold text-slate-800">{contact.name}</td>
                    <td className="py-3.5 px-4 text-slate-600 font-mono text-xs">{contact.email}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {contact.tags.map((tag) => (
                          <span key={tag} className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded-md font-mono text-[9px] uppercase font-semibold">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider font-mono
                        ${contact.status === 'subscribed' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}
                      `}>
                        {contact.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-400 text-xs">
                      {new Date(contact.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <button 
                        id={`delete-contact-btn-${contact.id}`}
                        onClick={() => onDeleteContact(contact.id)}
                        className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors inline-flex"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
