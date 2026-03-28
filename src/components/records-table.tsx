'use client';

import type { AttendanceRecord } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { BotMessageSquare, FileText } from 'lucide-react';

type RecordsTableProps = {
  records: AttendanceRecord[];
};

export function RecordsTable({ records }: RecordsTableProps) {
  if (records.length === 0) {
    return (
      <div className="text-center py-10 border-2 border-dashed rounded-lg">
        <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold">No Records Found</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Calculate and save your attendance to see your history here.
        </p>
      </div>
    );
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead className="text-center">Total</TableHead>
            <TableHead className="text-center">Attended</TableHead>
            <TableHead className="text-center">Percentage</TableHead>
            <TableHead className="text-center">Status</TableHead>
            <TableHead className="text-right">Guidance</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {records.map((record) => (
            <TableRow key={record.id}>
              <TableCell className="font-medium">
                {format(new Date(record.recordDate), 'MMM d, yyyy')}
              </TableCell>
              <TableCell className="text-center">{record.totalClasses}</TableCell>
              <TableCell className="text-center">{record.attendedClasses}</TableCell>
              <TableCell className="text-center font-semibold">
                {record.percentage.toFixed(2)}%
              </TableCell>
              <TableCell className="text-center">
                <Badge
                  variant={record.status === 'Safe' ? 'default' : 'destructive'}
                  className={record.status === 'Safe' ? 'bg-green-500/80' : 'bg-amber-500/80'}
                >
                  {record.status}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="sm">
                      View
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <BotMessageSquare className="w-5 h-5 text-primary" />
                        AI Guidance
                      </DialogTitle>
                      <DialogDescription>
                        {format(new Date(record.recordDate), 'eeee, MMMM d, yyyy')}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="py-4 text-sm text-foreground">
                      {record.guidanceMessage}
                    </div>
                  </DialogContent>
                </Dialog>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
