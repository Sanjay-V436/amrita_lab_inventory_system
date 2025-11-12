'use client';

import { useState } from 'react';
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
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { AddPurchaseRecordModal } from '@/components/add-purchase-record-modal';
import { useCollection, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/provider';
import type { PurchaseRecord } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';

export default function PurchaseDetailsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const firestore = useFirestore();
  
  const purchaseRecordsCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, 'purchase_records') : null),
    [firestore]
  );
  
  const { data: purchaseRecords, isLoading } = useCollection<PurchaseRecord>(
    purchaseRecordsCollection
  );

  const handleAddRecord = (newRecord: Omit<PurchaseRecord, 'id'>) => {
    if (!purchaseRecordsCollection) return;
    addDocumentNonBlocking(purchaseRecordsCollection, newRecord);
  };

  return (
    <>
      <AddPurchaseRecordModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onAddRecord={handleAddRecord}
      />
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Purchase Records</CardTitle>
            <CardDescription>A log of all component purchases.</CardDescription>
          </div>
          <Button onClick={() => setIsModalOpen(true)}>Add Record</Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Component</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Invoice ID</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                 <TableRow>
                  <TableCell colSpan={5}>
                    <Skeleton className="h-8 w-full" />
                  </TableCell>
                </TableRow>
              ) : purchaseRecords && purchaseRecords.length > 0 ? (
                purchaseRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell>
                      {format(record.date.toDate(), 'dd/MM/yyyy')}
                    </TableCell>
                    <TableCell>{record.componentName}</TableCell>
                    <TableCell>{record.quantityPurchased}</TableCell>
                    <TableCell>{record.supplier}</TableCell>
                    <TableCell>{record.invoiceId}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    No purchase records found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
