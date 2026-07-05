import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Plus, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const QuizMaker: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [questions, setQuestions] = useState<{ question: string; options: string[]; answer: number }[]>([
    { question: '', options: ['', '', '', ''], answer: 0 }
  ]);
  const [mode, setMode] = useState<'edit' | 'quiz'>('edit');
  const [answers, setAnswers] = useState<number[]>([]);
  const [score, setScore] = useState<number | null>(null);

  const addQuestion = useCallback(() => {
    setQuestions([...questions, { question: '', options: ['', '', '', ''], answer: 0 }]);
  }, [questions]);

  const updateQuestion = useCallback((index: number, field: 'question' | 'options' | 'answer', value: any) => {
    const newQuestions = [...questions];
    if (field === 'options') {
      newQuestions[index].options = value;
    } else if (field === 'answer') {
      newQuestions[index].answer = value;
    } else {
      newQuestions[index][field] = value;
    }
    setQuestions(newQuestions);
  }, [questions]);

  const startQuiz = useCallback(() => {
    const valid = questions.filter(q => q.question.trim() && q.options.every(o => o.trim()));
    if (valid.length === 0) {
      toast({ title: "Error", description: "Add at least one complete question", variant: "destructive" });
      return;
    }
    setMode('quiz');
    setAnswers(new Array(questions.length).fill(-1));
    setScore(null);
  }, [questions, toast]);

  const submitQuiz = useCallback(() => {
    let correct = 0;
    questions.forEach((q, i) => {
      if (answers[i] === q.answer) correct++;
    });
    setScore(correct);
  }, [questions, answers]);

  const copyQuiz = useCallback(async () => {
    const text = questions.map((q, i) => `${i + 1}. ${q.question}\n   a) ${q.options[0]}\n   b) ${q.options[1]}\n   c) ${q.options[2]}\n   d) ${q.options[3]}\n   Answer: ${String.fromCharCode(97 + q.answer)}\n`).join('\n');
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: "Quiz copied." }); }
    catch (error) { reportError(error as Error, 'QuizMaker.copy'); }
  }, [questions, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Quiz Maker</h1><p className="text-sm text-muted-foreground">Create and take multiple-choice quizzes</p></div>
        <div className="flex gap-2"><Badge variant="outline">Educational</Badge><Badge variant="secondary">Quiz</Badge></div>
      </div>
      {mode === 'edit' ? (
        <div className="space-y-4">
          <div className="flex gap-4 items-center">
            <Button onClick={addQuestion} className="gap-2"><Plus className="h-4 w-4" /> Add Question</Button>
            <Button onClick={startQuiz} disabled={questions.length === 0} className="gap-2">Start Quiz</Button>
            <Button variant="outline" onClick={copyQuiz} className="gap-2"><Copy className="h-4 w-4" /> Copy Quiz</Button>
          </div>
          <ScrollArea className="h-[500px]">
            {questions.map((q, qi) => (
              <Card key={qi} className="mb-4"><CardHeader><CardTitle className="flex items-center justify-between text-sm"><span>Question {qi + 1}</span>
                {questions.length > 1 && <Button variant="outline" size="sm" onClick={() => setQuestions(questions.filter((_, i) => i !== qi))}><Trash2 className="h-4 w-4" /></Button>}
              </CardTitle></CardHeader><CardContent className="space-y-3">
                <Input value={q.question} onChange={(e) => updateQuestion(qi, 'question', e.target.value)} placeholder="Enter your question..." />
                <div className="grid grid-cols-2 gap-2">
                  {['a', 'b', 'c', 'd'].map((letter, oi) => (
                    <div key={oi} className="flex items-center gap-2">
                      <input type="radio" name={`answer-${qi}`} checked={q.answer === oi} onChange={() => updateQuestion(qi, 'answer', oi)} />
                      <span className="text-sm font-semibold">{letter})</span>
                      <Input value={q.options[oi]} onChange={(e) => { const opts = [...q.options]; opts[oi] = e.target.value; updateQuestion(qi, 'options', opts); }} placeholder={`Option ${letter}`} className="flex-1" />
                    </div>
                  ))}
                </div>
              </CardContent></Card>
            ))}
          </ScrollArea>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex gap-4 items-center">
            <Button onClick={submitQuiz} className="gap-2">Submit Answers</Button>
            <Button variant="outline" onClick={() => { setMode('edit'); setScore(null); }}>Edit Quiz</Button>
            {score !== null && <Badge className="text-lg px-4 py-2">Score: {score}/{questions.length}</Badge>}
          </div>
          <ScrollArea className="h-[500px]">
            {questions.map((q, qi) => (
              <Card key={qi} className={`mb-4 ${score !== null ? (answers[qi] === q.answer ? 'border-green-500' : 'border-red-500') : ''}`}>
                <CardContent className="pt-6 space-y-3">
                  <div className="font-semibold">{qi + 1}. {q.question}</div>
                  {['a', 'b', 'c', 'd'].map((letter, oi) => (
                    <div key={oi} className={`flex items-center gap-2 p-2 rounded ${score !== null ? (oi === q.answer ? 'bg-green-50' : answers[qi] === oi ? 'bg-red-50' : '') : ''}`}>
                      <input type="radio" name={`quiz-answer-${qi}`} checked={answers[qi] === oi} onChange={() => { const a = [...answers]; a[qi] = oi; setAnswers(a); }} disabled={score !== null} />
                      <span className="text-sm font-semibold">{letter})</span>
                      <span>{q.options[oi]}</span>
                      {score !== null && oi === q.answer && <CheckCircle className="h-4 w-4 text-green-600 ml-auto" />}
                      {score !== null && answers[qi] === oi && oi !== q.answer && <XCircle className="h-4 w-4 text-red-600 ml-auto" />}
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </ScrollArea>
        </div>
      )}
    </div>
  );
};

export default QuizMaker;