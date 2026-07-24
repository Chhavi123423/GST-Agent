import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { dashboardService } from '../../services/dashboardService';
import StatCard from '../../components/Common/StatCard';
import TrustScoreTrend from '../../components/Charts/TrustScoreTrend';
import InvoiceStatusPie from '../../components/Charts/InvoiceStatusPie';
import ProcessingTimeGraph from '../../components/Charts/ProcessingTimeGraph';
import RecentActivity from '../../components/Dashboard/RecentActivity';
import { 
  FileCheck, 
  AlertOctagon, 
  Percent, 
  Timer, 
  TrendingUp, 
  FileDown, 
  PlusCircle 
} from 'lucide-react';

export const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [chartsData, setChartsData] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const [statsRes, chartsRes, activityRes] = await Promise.all([
          dashboardService.getStats(),
          dashboardService.getChartsData(),
          dashboardService.getRecentActivity()
        ]);
        setStats(statsRes.data);
        setChartsData(chartsRes.data);
        setRecentActivity(activityRes.data);
      } catch (error) {
        console.error('Error fetching dashboard content:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const handleViewActivity = (id) => {
    navigate(`/results?id=${id}`);
  };

  if (loading) {
    return (
      <div className="h-[60vh] w-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-gray-400 text-xs font-semibold uppercase tracking-widest">Aggregating Statistics...</span>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="space-y-8"
    >
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-white text-2xl font-bold tracking-tight">Compliance Ledger Overview</h2>
          <p className="text-gray-400 text-xs mt-1">Multi-agent verification reports and audit aggregates</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/upload')}
            className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-blue-500/25 transition-all hover:scale-[1.02] flex items-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            Audit New Invoice
          </button>
        </div>
      </div>

      {/* Stats grid */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Invoices Processed"
            value={stats.invoicesProcessed.value}
            change={stats.invoicesProcessed.change}
            isPositive={stats.invoicesProcessed.isPositive}
            icon={FileCheck}
            delay={0}
          />
          <StatCard
            title="Discrepancies Flagged"
            value={stats.fraudsDetected.value}
            change={stats.fraudsDetected.change}
            isPositive={stats.fraudsDetected.isPositive}
            icon={AlertOctagon}
            delay={0.05}
          />
          <StatCard
            title="Average Trust Rating"
            value={stats.averageTrustScore.value}
            change={stats.averageTrustScore.change}
            isPositive={stats.averageTrustScore.isPositive}
            icon={Percent}
            delay={0.1}
          />
          <StatCard
            title="Avg Audit Latency"
            value={stats.processingTime.value}
            change={stats.processingTime.change}
            isPositive={stats.processingTime.isPositive}
            icon={Timer}
            delay={0.15}
          />
        </div>
      )}

      {/* Main Charts block */}
      {chartsData && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <TrustScoreTrend data={chartsData.trustScoreTrend} />
          </div>
          <div>
            <InvoiceStatusPie data={chartsData.statusDistribution} />
          </div>
        </div>
      )}

      {/* Activity Logs & Volume Block */}
      {chartsData && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div>
            <RecentActivity activities={recentActivity} onView={handleViewActivity} />
          </div>
          <div className="lg:col-span-2">
            <ProcessingTimeGraph data={chartsData.processingVolumes} />
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default Dashboard;
