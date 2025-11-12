'use client';
import { notFound } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { IssueForm } from './issue-form';
import { format } from 'date-fns';
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, where, limit } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/provider';
import type { StudentRequest } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';

export default function IssuePage({ params }: { params: { id: string } }) {
  const { id } = params; // This is the refId from the URL
  const firestore = useFirestore();

  const requestQuery = useMemoFirebase(
    () =>
      firestore && id
        ? query(
            collection(firestore, 'requests'),
            where('refId', '==', id),
            limit(1)
          )
        : null,
    [firestore, id]
  );
  
  const { data: requests, isLoading } = useCollection<StudentRequest>(requestQuery);
  const request = requests?.[0];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-24 w-full" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-1/4" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!request) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Issue Components for: {request.refId}</CardTitle>
          <CardDescription>
            Review the request and check off items as you issue them.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <h3 className="font-semibold">Student Details</h3>
            <p>
              <strong>Name:</strong> {request.studentName}
            </p>
            <p>
              <strong>Roll No:</strong> {request.rollNo}
            </p>
            <p>
              <strong>Submission Date:</strong>{' '}
              {request.submissionDate ? format(request.submissionDate.toDate(), 'dd/MM/yyyy p') : 'N/A'}
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">Request Status</h3>
            <p>
              <strong>Status:</strong>{' '}
              <span className="font-bold text-destructive capitalize">
                {request.status}
              </span>
            </p>
          </div>
        </CardContent>
      </Card>
      <IssueForm request={request} />
    </div>
  );
}
