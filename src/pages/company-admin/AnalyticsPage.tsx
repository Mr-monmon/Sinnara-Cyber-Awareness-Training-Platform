import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Award } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { ExamResult, User as UserType } from '../../types';

interface EmployeePerformance {
  employee: UserType;
  preScore?: number;
  postScore?: number;
  improvement: number;
  status: string;
  coursesCompleted: number;
  totalCourses: number;
  examsCompleted: number;
  totalExams: number;
}

export const AnalyticsPage: React.FC = () => {
  const { user } = useAuth();
  const [performance, setPerformance] = useState<EmployeePerformance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, [user]);

  const loadAnalytics = async () => {
    if (!user?.company_id) return;

    try {
      const { data: employees } = await supabase
        .from('users')
        .select('*')
        .eq('company_id', user.company_id)
        .eq('role', 'EMPLOYEE');

      if (!employees) return;

      const { data: preExam } = await supabase
        .from('exams')
        .select('id')
        .eq('exam_type', 'PRE_ASSESSMENT')
        .maybeSingle();

      const { data: postExam } = await supabase
        .from('exams')
        .select('id')
        .eq('exam_type', 'POST_ASSESSMENT')
        .maybeSingle();

      const { data: allCourses } = await supabase
        .from('courses')
        .select('id')
        .eq('company_id', user.company_id);

      const totalCoursesCount = allCourses?.length || 0;

      const { data: allExams } = await supabase
        .from('exams')
        .select('id');

      const totalExamsCount = allExams?.length || 0;

      const performanceData: EmployeePerformance[] = await Promise.all(
        employees.map(async (emp) => {
          let preScore: number | undefined;
          let postScore: number | undefined;

          if (preExam) {
            const { data: preResult } = await supabase
              .from('exam_results')
              .select('percentage')
              .eq('employee_id', emp.id)
              .eq('exam_id', preExam.id)
              .order('completed_at', { ascending: false })
              .limit(1)
              .maybeSingle();

            if (preResult) preScore = Math.round(preResult.percentage);
          }

          if (postExam) {
            const { data: postResult } = await supabase
              .from('exam_results')
              .select('percentage')
              .eq('employee_id', emp.id)
              .eq('exam_id', postExam.id)
              .order('completed_at', { ascending: false })
              .limit(1)
              .maybeSingle();

            if (postResult) postScore = Math.round(postResult.percentage);
          }

          const { data: courseProgress } = await supabase
            .from('employee_courses')
            .select('id, completed_at')
            .eq('employee_id', emp.id);

          const coursesCompleted = courseProgress?.filter(cp => cp.completed_at !== null).length || 0;

          const { data: examResults } = await supabase
            .from('exam_results')
            .select('id')
            .eq('employee_id', emp.id);

          const examsCompleted = examResults?.length || 0;

          const improvement = (postScore && preScore) ? postScore - preScore : 0;
          const status = postScore
            ? postScore >= 70
              ? 'Passed'
              : 'Failed'
            : preScore
            ? 'In Progress'
            : 'Not Started';

          return {
            employee: emp,
            preScore,
            postScore,
            improvement,
            status,
            coursesCompleted,
            totalCourses: totalCoursesCount,
            examsCompleted,
            totalExams: totalExamsCount
          };
        })
      );

      setPerformance(performanceData);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const avgImprovement = performance.length > 0
    ? Math.round(performance.reduce((sum, p) => sum + p.improvement, 0) / performance.length)
    : 0;

  const passedCount = performance.filter(p => p.status === 'Passed').length;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Analytics & Reports</h1>
        <p className="text-slate-600">Pre/Post assessment comparison and performance tracking</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="p-3 bg-green-50 rounded-lg">
              <Award className="h-6 w-6 text-green-600" />
            </div>
            <span className="text-3xl font-bold text-slate-900">{passedCount}</span>
          </div>
          <div className="text-sm font-medium text-slate-600">Employees Passed</div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="p-3 bg-blue-50 rounded-lg">
              {avgImprovement >= 0 ? (
                <TrendingUp className="h-6 w-6 text-blue-600" />
              ) : (
                <TrendingDown className="h-6 w-6 text-blue-600" />
              )}
            </div>
            <span className="text-3xl font-bold text-slate-900">{avgImprovement > 0 ? '+' : ''}{avgImprovement}%</span>
          </div>
          <div className="text-sm font-medium text-slate-600">Avg Improvement</div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="p-3 bg-purple-50 rounded-lg">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
            <span className="text-3xl font-bold text-slate-900">
              {performance.length > 0 ? Math.round((passedCount / performance.length) * 100) : 0}%
            </span>
          </div>
          <div className="text-sm font-medium text-slate-600">Pass Rate</div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Employee
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Courses Progress
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Exams Taken
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Pre-Assessment
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Post-Assessment
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Improvement
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {performance.map((perf) => (
              <tr key={perf.employee.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 font-medium text-slate-900">
                  {perf.employee.full_name}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <div className="flex justify-between text-xs text-slate-600 mb-1">
                        <span>{perf.coursesCompleted}/{perf.totalCourses}</span>
                        <span>{perf.totalCourses > 0 ? Math.round((perf.coursesCompleted / perf.totalCourses) * 100) : 0}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all"
                          style={{ width: `${perf.totalCourses > 0 ? (perf.coursesCompleted / perf.totalCourses) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-600">
                  <span className="px-2 py-1 bg-slate-100 rounded-full text-sm">
                    {perf.examsCompleted}
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-600">
                  {perf.preScore !== undefined ? `${perf.preScore}%` : '-'}
                </td>
                <td className="px-6 py-4 text-slate-600">
                  {perf.postScore !== undefined ? `${perf.postScore}%` : '-'}
                </td>
                <td className="px-6 py-4">
                  {perf.improvement !== 0 ? (
                    <span className={`inline-flex items-center gap-1 ${
                      perf.improvement > 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {perf.improvement > 0 ? (
                        <TrendingUp className="h-4 w-4" />
                      ) : (
                        <TrendingDown className="h-4 w-4" />
                      )}
                      {perf.improvement > 0 ? '+' : ''}{perf.improvement}%
                    </span>
                  ) : (
                    <span className="text-slate-400">-</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    perf.status === 'Passed'
                      ? 'bg-green-100 text-green-800'
                      : perf.status === 'Failed'
                      ? 'bg-red-100 text-red-800'
                      : perf.status === 'In Progress'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-slate-100 text-slate-800'
                  }`}>
                    {perf.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {performance.length === 0 && (
          <div className="text-center py-12 text-slate-500">
            No employee data available yet.
          </div>
        )}
      </div>
    </div>
  );
};
