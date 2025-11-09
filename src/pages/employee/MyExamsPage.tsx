import React, { useState, useEffect } from 'react';
import { ClipboardCheck, Clock, CheckCircle, XCircle, TrendingUp, Lock, AlertCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Exam } from '../../types';

interface ExamWithStatus extends Exam {
  canTake: boolean;
  reason?: string;
  prerequisite_course_name?: string;
  attempts: number;
  max_attempts?: number;
  best_score?: number;
  last_attempt_date?: string;
  passed?: boolean;
  due_date?: string;
  is_mandatory?: boolean;
}

export const MyExamsPage: React.FC = () => {
  const { user } = useAuth();
  const [exams, setExams] = useState<ExamWithStatus[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadExams();
  }, [user]);

  const loadExams = async () => {
    if (!user) return;

    try {
      const assignedToEmployee = await supabase
        .from('assigned_exams')
        .select(`
          id,
          exam_id,
          due_date,
          max_attempts,
          is_mandatory
        `)
        .eq('assigned_to_employee', user.id)
        .eq('status', 'active');

      const allAssignments = assignedToEmployee.data || [];

      const assignedExamIds = allAssignments.map(ae => ae.exam_id);
      const assignedExamsMap = new Map(allAssignments.map(ae => [ae.exam_id, ae]));

      let examsQuery = supabase
        .from('exams')
        .select(`
          *,
          courses!exams_prerequisite_course_id_fkey(title)
        `);

      if (assignedExamIds.length > 0) {
        examsQuery = examsQuery.or(`exam_type.in.(PRE_ASSESSMENT,POST_ASSESSMENT),id.in.(${assignedExamIds.join(',')})`);
      } else {
        examsQuery = examsQuery.in('exam_type', ['PRE_ASSESSMENT', 'POST_ASSESSMENT']);
      }

      const { data: examsData } = await examsQuery.order('created_at');

      if (examsData) {
        const examsWithStatus = await Promise.all(
          examsData.map(async (exam) => {
            const assignmentInfo = assignedExamsMap.get(exam.id);
            const maxAttempts = assignmentInfo?.max_attempts || 1;

            const { data: attempts } = await supabase
              .from('exam_results')
              .select('score, percentage, passed, completed_at')
              .eq('employee_id', user.id)
              .eq('exam_id', exam.id)
              .order('completed_at', { ascending: false });

            const attemptCount = attempts?.length || 0;
            const bestAttempt = attempts && attempts.length > 0
              ? attempts.reduce((best, current) =>
                  current.score > (best.score || 0) ? current : best
                )
              : null;

            const hasReachedMaxAttempts = attemptCount >= maxAttempts;

            const hasPassed = bestAttempt?.passed || false;

            if (hasPassed) {
              return null;
            }

            const canTakeResult = hasReachedMaxAttempts
              ? { canTake: false, reason: `You have used all ${maxAttempts} attempt(s). Contact your admin to request more.` }
              : await checkCanTakeExam(exam.id, exam.exam_type, exam.prerequisite_course_id);

            return {
              ...exam,
              canTake: canTakeResult.canTake,
              reason: canTakeResult.reason,
              prerequisite_course_name: exam.courses?.title,
              attempts: attemptCount,
              max_attempts: maxAttempts,
              best_score: bestAttempt?.percentage,
              last_attempt_date: bestAttempt?.completed_at,
              passed: hasPassed,
              due_date: assignmentInfo?.due_date,
              is_mandatory: assignmentInfo?.is_mandatory
            };
          })
        );

        setExams(examsWithStatus.filter(e => e !== null) as ExamWithStatus[]);
      }
    } catch (error) {
      console.error('Error loading exams:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkCanTakeExam = async (examId: string, examType: string, prerequisiteCourseId: string | null): Promise<{ canTake: boolean; reason?: string }> => {
    if (!user) return { canTake: false, reason: 'Not authenticated' };

    try {
      if (examType === 'PRE_ASSESSMENT') {
        return { canTake: true };
      }

      if (prerequisiteCourseId) {
        const { data: courseProgress } = await supabase
          .from('employee_courses')
          .select('progress_percentage, status')
          .eq('employee_id', user.id)
          .eq('course_id', prerequisiteCourseId)
          .maybeSingle();

        if (!courseProgress || courseProgress.progress_percentage < 100) {
          return {
            canTake: false,
            reason: 'Complete the prerequisite course first'
          };
        }
      }

      return { canTake: true };
    } catch (error) {
      console.error('Error checking exam eligibility:', error);
      return { canTake: false, reason: 'Error checking eligibility' };
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const completedExams = exams.filter(e => e.passed).length;
  const totalExams = exams.length;
  const avgScore = exams.filter(e => e.best_score !== undefined).length > 0
    ? exams.filter(e => e.best_score !== undefined).reduce((sum, e) => sum + (e.best_score || 0), 0) / exams.filter(e => e.best_score !== undefined).length
    : 0;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">My Assessments</h1>
        <p className="text-slate-600">View your assessment results</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="p-3 bg-blue-50 rounded-lg">
              <ClipboardCheck className="h-6 w-6 text-blue-600" />
            </div>
            <span className="text-3xl font-bold text-slate-900">{totalExams}</span>
          </div>
          <div className="text-sm font-medium text-slate-600">Total Assessments</div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="p-3 bg-green-50 rounded-lg">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <span className="text-3xl font-bold text-slate-900">{completedExams}</span>
          </div>
          <div className="text-sm font-medium text-slate-600">Passed</div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="p-3 bg-purple-50 rounded-lg">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
            <span className="text-3xl font-bold text-slate-900">{avgScore.toFixed(0)}%</span>
          </div>
          <div className="text-sm font-medium text-slate-600">Average Score</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {exams.map((exam) => {
          const hasCompleted = exam.attempts > 0;

          return (
            <div key={exam.id} className={`bg-white rounded-xl shadow-sm border-2 overflow-hidden hover:shadow-lg transition-all ${
              hasCompleted ? 'border-slate-300' : exam.canTake ? 'border-blue-200' : 'border-slate-300 opacity-75'
            }`}>
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-lg ${
                    hasCompleted ? 'bg-slate-100' : exam.canTake ? 'bg-blue-50' : 'bg-slate-100'
                  }`}>
                    {hasCompleted ? (
                      <CheckCircle className="h-6 w-6 text-slate-400" />
                    ) : exam.canTake ? (
                      <ClipboardCheck className="h-6 w-6 text-blue-600" />
                    ) : (
                      <Lock className="h-6 w-6 text-slate-400" />
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      exam.exam_type === 'PRE_ASSESSMENT'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-purple-100 text-purple-800'
                    }`}>
                      {exam.exam_type === 'PRE_ASSESSMENT' ? 'Pre-Assessment' : 'Post-Assessment'}
                    </span>
                    {exam.passed && (
                      <span className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                        <CheckCircle className="h-3 w-3" />
                        Passed
                      </span>
                    )}
                    {exam.attempts > 0 && !exam.passed && (
                      <span className="flex items-center gap-1 px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                        <XCircle className="h-3 w-3" />
                        Not Passed
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="text-lg font-bold text-slate-900 mb-2">{exam.title}</h3>
                <p className="text-slate-600 text-sm mb-4">{exam.description}</p>

                <div className="flex items-center gap-4 mb-4 text-sm text-slate-600">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{exam.time_limit_minutes || 30} minutes</span>
                  </div>
                  <div>Passing: {exam.passing_score}%</div>
                </div>

                {hasCompleted ? (
                  <div className="mb-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <h4 className="text-sm font-semibold text-slate-900 mb-3">Your Result</h4>
                    {exam.best_score !== undefined && (
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-slate-600">Score:</span>
                        <span className={`text-2xl font-bold ${
                          exam.passed ? 'text-green-600' : 'text-red-600'
                        }`}>{exam.best_score.toFixed(1)}%</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center text-sm mb-2">
                      <span className="text-slate-600">Attempts:</span>
                      <span className="text-slate-900">{exam.attempts} / {exam.max_attempts || 1}</span>
                    </div>
                    {exam.last_attempt_date && (
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-600">Completed:</span>
                        <span className="text-slate-900">{new Date(exam.last_attempt_date).toLocaleDateString()}</span>
                      </div>
                    )}
                    {exam.canTake && exam.attempts < (exam.max_attempts || 1) && (
                      <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg flex items-start gap-2">
                        <AlertCircle className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-green-900">
                          You have {(exam.max_attempts || 1) - exam.attempts} attempt(s) remaining.
                        </p>
                      </div>
                    )}
                    {!exam.canTake && (
                      <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-2">
                        <AlertCircle className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-blue-900">
                          {exam.reason || 'Contact your Company Admin if you need to retake this assessment.'}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    {!exam.canTake && exam.reason && (
                      <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2">
                        <Lock className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="text-sm font-medium text-amber-900">{exam.reason}</div>
                          {exam.prerequisite_course_name && (
                            <div className="text-xs text-amber-700 mt-1">
                              Required: {exam.prerequisite_course_name}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {exam.canTake && (
                      <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-sm text-green-900 font-medium">
                          ✓ You are eligible to take this assessment
                        </p>
                      </div>
                    )}
                  </>
                )}

                <button
                  onClick={() => exam.canTake && !(hasCompleted && exam.attempts >= (exam.max_attempts || 1)) && (window.location.href = `/employee/exam/${exam.id}`)}
                  disabled={!exam.canTake || (hasCompleted && exam.attempts >= (exam.max_attempts || 1))}
                  className={`w-full py-3 rounded-lg flex items-center justify-center gap-2 font-medium transition-all ${
                    hasCompleted && exam.attempts >= (exam.max_attempts || 1)
                      ? 'bg-slate-200 text-slate-600 cursor-not-allowed'
                      : exam.canTake
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white hover:from-blue-700 hover:to-cyan-700 cursor-pointer'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {hasCompleted && exam.attempts >= (exam.max_attempts || 1) ? (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      No Attempts Remaining
                    </>
                  ) : exam.canTake ? (
                    <>
                      <ClipboardCheck className="h-4 w-4" />
                      {hasCompleted ? 'Retake Assessment' : 'Start Assessment'}
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" />
                      Locked
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {exams.length === 0 && (
        <div className="text-center py-12 text-slate-500 bg-white rounded-xl border border-slate-200">
          <ClipboardCheck className="h-12 w-12 text-slate-400 mx-auto mb-4" />
          <p className="text-lg font-medium">No assessments available yet.</p>
          <p className="text-sm">Check back later!</p>
        </div>
      )}
    </div>
  );
};
