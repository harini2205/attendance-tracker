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
import { BotMessageSquare, FileText, CheckCircle2, AlertTriangle } from 'lucide-react';

type RecordsTableProps = {
  records: AttendanceRecord[];
};

export function RecordsTable({ records }: RecordsTableProps) {
  if (records.length === 0) {
    return (
      <div className="text-center py-12 px-6 border-2 border-dashed rounded-lg bg-white/5 dark:bg-black/5">
        <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold">No Records Found</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Your saved attendance records will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-white/5 dark:bg-black/5 hover:bg-white/10 dark:hover:bg-black/10">
            <TableHead>Date</TableHead>
            <TableHead className="text-center">Percentage</TableHead>
            <TableHead className="text-center">Status</TableHead>
            <TableHead className="text-right">AI Guidance</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {records.map((record) => (
            <TableRow key={record.id} className="hover:bg-white/10 dark:hover:bg-black/10">
              <TableCell className="font-medium">
                {format(new Date(record.recordDate), 'MMM d, yyyy')}
              </TableCell>
              <TableCell className="text-center font-semibold">
                {record.percentage.toFixed(2)}%
              </TableCell>
              <TableCell className="text-center">
                <Badge
                  variant={record.status === 'Safe' ? 'default' : 'destructive'}
                  className={record.status === 'Safe' 
                    ? 'bg-green-500/80 hover:bg-green-500/90 text-white' 
                    : 'bg-red-500/80 hover:bg-red-500/90 text-white'}
                >
                  {record.status === 'Safe' 
                    ? <CheckCircle2 className="w-4 h-4 mr-1"/>
                    : <AlertTriangle className="w-4 h-4 mr-1"/>
                  }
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
                  <DialogContent className="backdrop-blur-sm bg-white/30 dark:bg-black/30">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <BotMessageSquare className="w-5 h-5 text-primary" />
                        AI Guidance
                      </DialogTitle>
                      <DialogDescription>
                        For your record on {format(new Date(record.recordDate), 'eeee, MMMM d, yyyy')}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="py-4 text-sm text-foreground/90">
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
