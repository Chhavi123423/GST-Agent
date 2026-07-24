import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Table, Space, Button, Input, Select, Popconfirm, message } from 'antd';
import { Search, Eye, Trash2, Filter, Shield, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';
import { historyService } from '../../services/historyService';

const { Option } = Select;

export const History = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [riskLevel, setRiskLevel] = useState('All');
  const [pagination, setPagination] = useState({ current: 1, pageSize: 6, total: 0 });

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const filters = {
        search,
        status,
        riskLevel,
        page: pagination.current,
        limit: pagination.pageSize
      };
      
      const response = await historyService.getHistory(filters);
      if (response.data.success) {
        setData(response.data.data);
        setPagination(prev => ({
          ...prev,
          total: response.data.pagination.total
        }));
      }
    } catch (err) {
      message.error('Failed to load verification logs.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [search, status, riskLevel, pagination.current]);

  const handleTableChange = (newPagination) => {
    setPagination(prev => ({
      ...prev,
      current: newPagination.current
    }));
  };

  const handleView = (id) => {
    navigate(`/results?id=${id}`);
  };

  const handleDelete = async (id) => {
    try {
      const res = await historyService.deleteHistory(id);
      if (res.data.success) {
        message.success('Invoice history node deleted successfully.');
        // Refresh page index
        if (data.length === 1 && pagination.current > 1) {
          setPagination(prev => ({ ...prev, current: prev.current - 1 }));
        } else {
          fetchHistory();
        }
      }
    } catch (err) {
      message.error('Failed to delete history record.');
    }
  };

  // Status cell style mapping
  const getStatusBadge = (text) => {
    let colorClass = 'text-gray-400 border-white/5 bg-white/5';
    if (text === 'Verified') colorClass = 'text-emerald-400 border-emerald-500/10 bg-emerald-500/5';
    else if (text === 'Tax Mismatch') colorClass = 'text-amber-400 border-amber-500/10 bg-amber-500/5';
    else if (text === 'Invalid GSTIN' || text === 'Suspected Fraud') colorClass = 'text-red-500 border-red-500/10 bg-red-500/5';

    return (
      <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase tracking-wider ${colorClass}`}>
        {text}
      </span>
    );
  };

  // Risk cell style mapping
  const getRiskBadge = (text) => {
    let colorClass = 'text-emerald-400';
    if (text === 'Medium') colorClass = 'text-amber-400';
    else if (text === 'High') colorClass = 'text-red-500 font-semibold';

    return (
      <span className={`flex items-center gap-1.5 text-xs font-semibold ${colorClass}`}>
        <Shield className="w-3.5 h-3.5" fill="currentColor" fillOpacity={0.1} />
        {text}
      </span>
    );
  };

  const columns = [
    {
      title: 'Invoice Ref',
      dataIndex: 'fileName',
      key: 'fileName',
      render: (text) => <span className="text-white font-semibold">{text}</span>,
    },
    {
      title: 'Vendor Entity',
      dataIndex: 'vendor',
      key: 'vendor',
      render: (text) => <span className="text-gray-300 font-medium">{text}</span>,
    },
    {
      title: 'Supplier GSTIN',
      dataIndex: 'gstin',
      key: 'gstin',
      render: (text) => <span className="font-mono text-gray-500 text-[10px]">{text}</span>,
    },
    {
      title: 'Score',
      dataIndex: 'trustScore',
      key: 'trustScore',
      sorter: (a, b) => a.trustScore - b.trustScore,
      render: (score) => {
        let color = 'text-emerald-400';
        if (score < 50) color = 'text-red-500';
        else if (score < 85) color = 'text-amber-400';
        return <span className={`font-bold font-mono ${color}`}>{score}%</span>;
      }
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => getStatusBadge(status),
    },
    {
      title: 'Risk Profile',
      dataIndex: 'riskLevel',
      key: 'riskLevel',
      render: (risk) => getRiskBadge(risk),
    },
    {
      title: 'Audit Date',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <button
            onClick={() => handleView(record.id)}
            className="p-1.5 rounded-lg bg-white/5 border border-white/5 hover:border-blue-500/30 hover:bg-blue-500/10 text-gray-400 hover:text-blue-400 transition-all cursor-pointer"
          >
            <Eye className="w-4 h-4" />
          </button>
          
          <Popconfirm
            title="Delete compliance record?"
            description="Are you sure to delete this audit history from registry ledger?"
            onConfirm={() => handleDelete(record.id)}
            okText="Delete Ledger"
            cancelText="Cancel"
            okButtonProps={{ danger: true }}
            className="dark-popconfirm"
          >
            <button
              className="p-1.5 rounded-lg bg-white/5 border border-white/5 hover:border-red-500/30 hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-all cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-left">
          <h2 className="text-white text-2xl font-bold tracking-tight">Invoice History Ledger</h2>
          <p className="text-gray-400 text-xs mt-1">Access audit histories, scores, and mathematical error profiles.</p>
        </div>
        <button 
          onClick={fetchHistory}
          className="p-2.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 text-gray-400 hover:text-white transition-all cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* Filters Area */}
      <div className="glass-panel p-5 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search by vendor, file ref..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="glass-input pl-10 pr-4 py-2 w-full text-xs font-semibold"
          />
        </div>

        {/* Multi-Select Select Filters */}
        <div className="flex items-center gap-4 w-full md:w-auto justify-end">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-500 uppercase tracking-widest font-extrabold">Status</span>
            <Select 
              value={status} 
              onChange={setStatus} 
              style={{ width: 150 }}
            >
              <Option value="All">All Statuses</Option>
              <Option value="Verified">Verified</Option>
              <Option value="Tax Mismatch">Tax Mismatch</Option>
              <Option value="Invalid GSTIN">Invalid GSTIN</Option>
              <Option value="Suspected Fraud">Suspected Fraud</Option>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-500 uppercase tracking-widest font-extrabold">Risk</span>
            <Select 
              value={riskLevel} 
              onChange={setRiskLevel} 
              style={{ width: 130 }}
            >
              <Option value="All">All Risks</Option>
              <Option value="Low">Low Risk</Option>
              <Option value="Medium">Medium Risk</Option>
              <Option value="High">High Risk</Option>
            </Select>
          </div>
        </div>
      </div>

      {/* Main Table view */}
      <div className="glass-panel rounded-2xl p-4 overflow-hidden border border-white/5 text-left">
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: false,
          }}
          onChange={handleTableChange}
        />
      </div>

      <style>{`
        .ant-table-wrapper .ant-table-pagination.ant-pagination {
          margin: 16px 0 0 0 !important;
        }
        .ant-popover-inner {
          background-color: #1f2937 !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
        }
        .ant-popconfirm-title {
          color: white !important;
        }
        .ant-popconfirm-description {
          color: #9ca3af !important;
        }
        .ant-btn-default {
          background-color: rgba(255,255,255,0.05) !important;
          border-color: rgba(255,255,255,0.08) !important;
          color: white !important;
        }
        .ant-btn-default:hover {
          background-color: rgba(255,255,255,0.1) !important;
          color: white !important;
        }
      `}</style>
    </motion.div>
  );
};

export default History;
