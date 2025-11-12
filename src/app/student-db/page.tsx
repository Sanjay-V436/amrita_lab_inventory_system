'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowUpDown } from 'lucide-react';
import { format } from 'date-fns';
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/provider';
import type { StudentRequest } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';

type SortOrder = 'asc' | 'desc';

export default function StudentDBPage() {
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const firestore = useFirestore();

  const nonPendingRequestsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, 'requests'),
      where('status', 'in', ['issued', 'returned', 'overdue'])
    );
  }, [firestore]);

  const { data: nonPendingRequests, isLoading } = useCollection<StudentRequest>(
    nonPendingRequestsQuery
  );

  const sortedRequests = useMemo(() => {
    if (!nonPendingRequests) return [];
    return [...nonPendingRequests].sort((a, b) => {
      const dateA = a.submissionDate?.toDate().getTime() || 0;
      const dateB = b.submissionDate?.toDate().getTime() || 0;
      return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });
  }, [nonPendingRequests, sortOrder]);

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'issued':
        return 'default';
      case 'returned':
        return 'secondary';
      case 'overdue':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Student Database</CardTitle>
        <CardDescription>
          A log of all issued, returned, and overdue component requests.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ref ID</TableHead>
              <TableHead>Student Name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Issue Date</TableHead>
              <TableHead
                className="cursor-pointer"
                onClick={toggleSortOrder}
              >
                <div className="flex items-center gap-2">
                  Expected Return
                  <ArrowUpDown className="h-4 w-4" />
                </div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
               <TableRow>
                <TableCell colSpan={5}>
                  <Skeleton className="h-8 w-full" />
                </TableCell>
              </TableRow>
            ) : sortedRequests.length > 0 ? (
              sortedRequests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className="font-medium">
                    <Button variant="link" asChild className="p-0">
                      <Link href={`/return/${request.refId}`}>
                        {request.refId}
                      </Link>
                    </Button>
                  </TableCell>
                  <TableCell>{request.studentName}</TableCell>
                  <TableCell>
                    <Badge
                      variant={getStatusVariant(request.status)}
                      className="capitalize"
                    >
                      {request.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {request.issueDate
                      ? format(request.issueDate.toDate(), 'dd/MM/yyyy')
                      : 'N/A'}
                  </TableCell>
                  <TableCell>
                    {request.expectedReturnDate
                      ? format(request.expectedReturnDate.toDate(), 'dd/MM/yyyy')
                      : 'N/A'}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center">
                  No records found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
