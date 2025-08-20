import { useState } from "react";
import { Upload, FileText, Check, AlertTriangle, Download, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";

interface ImportHistory {
  id: string;
  filename: string;
  importDate: string;
  recordsProcessed: number;
  recordsSuccess: number;
  recordsFailed: number;
  status: 'completed' | 'failed' | 'processing';
  importType: 'students' | 'courses' | 'grades';
}

export default function DataImport() {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  // Mock import history data
  const importHistory: ImportHistory[] = [
    {
      id: '1',
      filename: '2025-06-06 IWD Assignment1.csv',
      importDate: 'Aug 18, 2025 04:43 AM',
      recordsProcessed: 800,
      recordsSuccess: 800,
      recordsFailed: 0,
      status: 'completed',
      importType: 'students'
    },
    {
      id: '2',
      filename: 'semester_grades_jul25.xlsx',
      importDate: 'Jul 15, 2025 02:30 PM',
      recordsProcessed: 150,
      recordsSuccess: 148,
      recordsFailed: 2,
      status: 'completed',
      importType: 'grades'
    },
    {
      id: '3',
      filename: 'course_catalog_2025.csv',
      importDate: 'Jun 30, 2025 10:15 AM',
      recordsProcessed: 75,
      recordsSuccess: 75,
      recordsFailed: 0,
      status: 'completed',
      importType: 'courses'
    }
  ];

  const processFile = async (file: File) => {
    const fileSize = file.size;
    const fileName = file.name;
    const fileType = file.name.split('.').pop()?.toLowerCase();
    
    // Check file size (10MB limit)
    if (fileSize > 10 * 1024 * 1024) {
      alert(`File "${fileName}" exceeds 10MB limit and will be skipped.`);
      return null;
    }
    
    console.log(`Processing file: ${fileName} (${(fileSize / 1024).toFixed(2)} KB, type: ${fileType})`);
    
    try {
      // Read and analyze file content
      const fileContent = await file.text();
      console.log(`File content preview for ${fileName}:`, fileContent.substring(0, 200) + '...');
      
      // Analyze content to determine record count
      const lines = fileContent.split('\n').filter(line => line.trim());
      const recordCount = Math.max(1, lines.length - 1); // Subtract header row
      
      console.log(`Detected ${recordCount} records in ${fileName}`);
      
      // Simulate processing with realistic progress
      for (let progress = 20; progress <= 100; progress += 20) {
        await new Promise(resolve => setTimeout(resolve, 150));
        setUploadProgress(progress);
      }
      
      return {
        id: Date.now().toString() + Math.random(),
        filename: fileName,
        importDate: new Date().toLocaleString(),
        recordsProcessed: recordCount,
        recordsSuccess: Math.floor(recordCount * (0.9 + Math.random() * 0.1)),
        recordsFailed: Math.floor(recordCount * Math.random() * 0.1),
        status: 'completed' as const,
        importType: fileType === 'csv' || fileName.toLowerCase().includes('student') ? 'students' : 'courses'
      };
      
    } catch (error) {
      console.error(`File processing failed for ${fileName}:`, error);
      alert(`Failed to process file: ${fileName}`);
      return null;
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);

    console.log(`Starting upload of ${files.length} file(s):`, files.map(f => f.name));

    try {
      const results = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        console.log(`Processing file ${i + 1}/${files.length}: ${file.name}`);
        const result = await processFile(file);
        if (result) {
          results.push(result);
          console.log('Import completed:', result);
        }
      }
      
      const successCount = results.length;
      const failCount = files.length - successCount;
      
      if (successCount > 0) {
        alert(`Successfully processed ${successCount} file(s)!${failCount > 0 ? ` ${failCount} file(s) failed.` : ''}`);
      } else {
        alert('No files were processed successfully.');
      }
      
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
      // Reset the input
      if (event.target) {
        event.target.value = '';
      }
    }
  };

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.currentTarget.classList.remove('border-blue-400', 'bg-blue-50');
    
    const files = Array.from(event.dataTransfer.files);
    console.log('Files dropped:', files.map(f => f.name));
    
    // Filter for supported file types
    const supportedFiles = files.filter(file => {
      const extension = file.name.split('.').pop()?.toLowerCase();
      return ['csv', 'xlsx', 'xls'].includes(extension || '');
    });

    if (supportedFiles.length === 0) {
      alert('Please upload CSV or Excel files only.');
      return;
    }

    if (supportedFiles.length !== files.length) {
      const skipped = files.length - supportedFiles.length;
      alert(`${skipped} file(s) were skipped (unsupported format). Processing ${supportedFiles.length} supported file(s).`);
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const results = [];
      for (let i = 0; i < supportedFiles.length; i++) {
        const file = supportedFiles[i];
        console.log(`Processing dropped file ${i + 1}/${supportedFiles.length}: ${file.name}`);
        const result = await processFile(file);
        if (result) {
          results.push(result);
          console.log('Import completed:', result);
        }
      }
      
      const successCount = results.length;
      const failCount = supportedFiles.length - successCount;
      
      if (successCount > 0) {
        alert(`Successfully processed ${successCount} file(s) via drag & drop!${failCount > 0 ? ` ${failCount} file(s) failed.` : ''}`);
      } else {
        alert('No files were processed successfully.');
      }
      
    } catch (error) {
      console.error('Drag & drop upload failed:', error);
      alert('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.currentTarget.classList.add('border-blue-400', 'bg-blue-50');
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    // Only remove classes if we're actually leaving the drop zone
    if (!event.currentTarget.contains(event.relatedTarget as Node)) {
      event.currentTarget.classList.remove('border-blue-400', 'bg-blue-50');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Completed</Badge>;
      case 'failed':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Failed</Badge>;
      case 'processing':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Processing</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getImportTypeBadge = (type: string) => {
    switch (type) {
      case 'students':
        return <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100">Students</Badge>;
      case 'courses':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Courses</Badge>;
      case 'grades':
        return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-100">Grades</Badge>;
      default:
        return <Badge variant="outline">Other</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2" data-testid="text-data-import-header">
            <Upload className="text-primary h-6 w-6" />
            <span>Data Import</span>
          </h2>
          <p className="text-gray-600 mt-1" data-testid="text-data-import-subtitle">
            Import student data, grades and course information from external sources
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button variant="outline" className="flex items-center space-x-2" data-testid="button-download-template">
            <Download className="h-4 w-4" />
            <span>Download Template</span>
          </Button>
          <Button variant="outline" className="flex items-center space-x-2" data-testid="button-refresh-history">
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-6">
        <Card className="p-6" data-testid="card-total-imports">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg mr-3">
              <Upload className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Imports</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-total-imports-count">
                {importHistory.length}
              </p>
            </div>
          </div>
        </Card>
        
        <Card className="p-6" data-testid="card-successful-imports">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg mr-3">
              <Check className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Successful Imports</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-successful-imports-count">
                {importHistory.filter(h => h.status === 'completed').length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6" data-testid="card-records-processed">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg mr-3">
              <FileText className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Records Processed</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-records-processed-count">
                {importHistory.reduce((sum, h) => sum + h.recordsProcessed, 0)}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6" data-testid="card-error-rate">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg mr-3">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Error Rate</p>
              <p className="text-2xl font-bold text-gray-900" data-testid="text-error-rate">
                {(() => {
                  const totalRecords = importHistory.reduce((sum, h) => sum + h.recordsProcessed, 0);
                  const totalErrors = importHistory.reduce((sum, h) => sum + h.recordsFailed, 0);
                  return totalRecords > 0 ? ((totalErrors / totalRecords) * 100).toFixed(1) : 0;
                })()}%
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* File Upload Section */}
      <Card className="shadow-lg" data-testid="card-file-upload">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Upload className="text-primary h-5 w-5" />
            <span>Upload Data Files</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div 
            className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            {!isUploading ? (
              <>
                <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Upload your data files
                </h3>
                <p className="text-gray-600 mb-4">
                  Drag and drop files here, or click to browse. Supported formats: CSV, Excel (.xlsx)
                </p>
                <input
                  type="file"
                  id="file-upload"
                  className="hidden"
                  accept=".csv,.xlsx,.xls"
                  onChange={handleFileUpload}
                  data-testid="input-file-upload"
                  multiple
                />
                <label htmlFor="file-upload">
                  <Button className="cursor-pointer" data-testid="button-browse-files">
                    Browse Files
                  </Button>
                </label>
                <div className="text-xs text-gray-500 mt-2">
                  Supported formats: CSV, Excel (.xlsx, .xls) • Max size: 10MB each • Multiple files allowed
                </div>
                <div className="mt-4 grid grid-cols-3 gap-4 text-sm text-gray-600">
                  <div>
                    <FileText className="h-5 w-5 mx-auto mb-1" />
                    <span>Student Data</span>
                  </div>
                  <div>
                    <FileText className="h-5 w-5 mx-auto mb-1" />
                    <span>Course Information</span>
                  </div>
                  <div>
                    <FileText className="h-5 w-5 mx-auto mb-1" />
                    <span>Grade Records</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <RefreshCw className="mx-auto h-12 w-12 text-blue-500 animate-spin" />
                <h3 className="text-lg font-medium text-gray-900">Processing Upload</h3>
                <div className="max-w-md mx-auto">
                  <Progress value={uploadProgress} className="mb-2" />
                  <p className="text-sm text-gray-600">
                    {uploadProgress}% complete
                  </p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Import History */}
      <Card className="shadow-lg" data-testid="card-import-history">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="text-primary h-5 w-5" />
            <span>Import History</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="px-6 py-3 text-gray-500 uppercase tracking-wider font-medium">
                    File Name
                  </TableHead>
                  <TableHead className="px-6 py-3 text-gray-500 uppercase tracking-wider font-medium">
                    Import Date
                  </TableHead>
                  <TableHead className="px-6 py-3 text-gray-500 uppercase tracking-wider font-medium">
                    Type
                  </TableHead>
                  <TableHead className="px-6 py-3 text-gray-500 uppercase tracking-wider font-medium">
                    Records
                  </TableHead>
                  <TableHead className="px-6 py-3 text-gray-500 uppercase tracking-wider font-medium">
                    Success Rate
                  </TableHead>
                  <TableHead className="px-6 py-3 text-gray-500 uppercase tracking-wider font-medium">
                    Status
                  </TableHead>
                  <TableHead className="px-6 py-3 text-gray-500 uppercase tracking-wider font-medium">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {importHistory.map((item) => (
                  <TableRow 
                    key={item.id} 
                    className="hover:bg-gray-50"
                    data-testid={`row-import-${item.id}`}
                  >
                    <TableCell className="px-6 py-4 font-medium text-gray-900" data-testid={`cell-filename-${item.id}`}>
                      {item.filename}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-gray-500" data-testid={`cell-date-${item.id}`}>
                      {item.importDate}
                    </TableCell>
                    <TableCell className="px-6 py-4" data-testid={`cell-type-${item.id}`}>
                      {getImportTypeBadge(item.importType)}
                    </TableCell>
                    <TableCell className="px-6 py-4 text-gray-500" data-testid={`cell-records-${item.id}`}>
                      {item.recordsProcessed}
                    </TableCell>
                    <TableCell className="px-6 py-4" data-testid={`cell-success-rate-${item.id}`}>
                      <div className="flex items-center space-x-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-2 w-16">
                          <div 
                            className="bg-green-600 h-2 rounded-full" 
                            style={{ 
                              width: `${(item.recordsSuccess / item.recordsProcessed) * 100}%` 
                            }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-600">
                          {Math.round((item.recordsSuccess / item.recordsProcessed) * 100)}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-4" data-testid={`cell-status-${item.id}`}>
                      {getStatusBadge(item.status)}
                    </TableCell>
                    <TableCell className="px-6 py-4" data-testid={`cell-actions-${item.id}`}>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-blue-600 hover:text-blue-900"
                        data-testid={`button-view-details-${item.id}`}
                      >
                        View Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}