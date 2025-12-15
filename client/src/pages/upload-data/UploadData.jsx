import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, File, CheckCircle, Download, AlertCircle } from 'lucide-react';
import * as XLSX from 'xlsx';

const UploadData = () => {
  const navigate = useNavigate();
  const [fileToUpload, setFileToUpload] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
        setError('Invalid file type. Please upload an Excel file (.xlsx or .xls)');
        setTimeout(() => setError(''), 4000);
        return;
      }
      
      setError('');
      setFileToUpload(file);
      // Navigate to financial statements sheet with file after a short delay to show selection
      setTimeout(() => {
        navigate('/dashboard/financial-statements', { state: { file } });
      }, 500);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      // Validate file type
      if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
        setError('Invalid file type. Please upload an Excel file (.xlsx or .xls)');
        setTimeout(() => setError(''), 4000);
        return;
      }
      
      setError('');
      setFileToUpload(file);
      // Navigate to financial statements sheet with file after a short delay
      setTimeout(() => {
        navigate('/dashboard/financial-statements', { state: { file } });
      }, 500);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  // Generate and download sample Excel template
  const downloadSampleTemplate = () => {
    const wb = XLSX.utils.book_new();
    
    // Sample data with years and metrics
    const sampleData = [
      ['Metric', 'FY2019', 'FY2020', 'FY2021', 'FY2022', 'FY2023'],
      ['Revenue', 850000000, 900000000, 950000000, 1000000000, 1050000000],
      ['Net profit', 180000000, 195000000, 210000000, 225000000, 240000000],
      ['EBIT', 210000000, 225000000, 240000000, 255000000, 270000000],
      ['Equity', 340000000, 360000000, 380000000, 400000000, 420000000],
      ['Capex', 85000000, 90000000, 95000000, 100000000, 105000000],
      ['Interest expense', 12000000, 13000000, 14000000, 15000000, 16000000],
      ['Cash and bank balances', 150000000, 160000000, 170000000, 180000000, 190000000],
      ['Current assets', 300000000, 325000000, 350000000, 375000000, 400000000],
      ['Current liabilities', 200000000, 215000000, 230000000, 245000000, 260000000],
      ['Short term debt', 40000000, 43000000, 46000000, 48000000, 50000000],
      ['Long term debt', 96000000, 101000000, 106000000, 112000000, 118000000],
    ];
    
    const ws = XLSX.utils.aoa_to_sheet(sampleData);
    
    // Set column widths
    ws['!cols'] = [
      { wch: 30 }, // Metric column
      { wch: 15 }, // Year columns
      { wch: 15 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 }
    ];
    
    XLSX.utils.book_append_sheet(wb, ws, 'Data Input');
    
    // Save file
    XLSX.writeFile(wb, 'Financial_Data_Template.xlsx');
  };

  return (
    <div className="w-full px-6 py-3">
      <div className="bg-white border border-gray-200 p-6 rounded">
        <div className="mb-4">
          <h1 className="text-xl font-bold text-gray-900 mb-1">Upload Financial Data</h1>
          <p className="text-sm text-gray-600">
            Upload your Excel file to automatically populate financial data
          </p>
        </div>
        <div className="max-w-2xl mx-auto">
          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}
          
          <div 
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${
              isDragging 
                ? 'border-blue-500 bg-blue-50' 
                : fileToUpload 
                ? 'border-green-500 bg-green-50'
                : 'border-gray-300 bg-white'
            }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            {fileToUpload ? (
              <>
                <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <h3 className="text-sm font-semibold text-gray-900 mb-2">File Selected!</h3>
                <div className="flex items-center justify-center gap-2 mb-4">
                  <File className="h-4 w-4 text-green-600" />
                  <p className="text-xs text-gray-700 font-medium">{fileToUpload.name}</p>
                </div>
                <p className="text-xs text-gray-600 mb-4">
                  Redirecting to data input sheet...
                </p>
              </>
            ) : (
              <>
                <Upload className={`h-12 w-12 mx-auto mb-4 ${isDragging ? 'text-blue-500' : 'text-gray-400'}`} />
                <h3 className="text-sm font-semibold text-gray-900 mb-2">
                  {isDragging ? 'Drop your file here' : 'Upload Excel File'}
                </h3>
            <p className="text-xs text-gray-600 mb-4">
                  {isDragging 
                    ? 'Release to upload' 
                    : 'Drag and drop your file here, or click to browse'}
            </p>
                <label className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700 cursor-pointer transition-colors">
              <Upload className="h-4 w-4" />
              Choose File
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
              </>
            )}
          </div>
          
          {/* Download Sample Template */}
          <div className="mt-6 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 p-4 rounded-lg">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h4 className="text-sm font-semibold text-green-900 mb-2 flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  Need a Template?
                </h4>
                <p className="text-xs text-green-800 mb-3">
                  Download our sample Excel template to see the correct format for your financial data.
                </p>
              </div>
            </div>
            <button
              onClick={downloadSampleTemplate}
              className="w-full px-4 py-2 bg-green-600 text-white text-sm font-medium rounded hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
            >
              <Download className="h-4 w-4" />
              Download Sample Template
            </button>
          </div>

          {/* Supported Statement Types */}
          <div className="mt-4 bg-purple-50 border border-purple-200 p-4 rounded">
            <h4 className="text-sm font-semibold text-purple-900 mb-3 flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              Supported Financial Statements
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              <div className="bg-white p-2 rounded border border-purple-100">
                <p className="font-bold text-purple-900 mb-1">📊 Income Statement</p>
                <p className="text-purple-700 text-[10px]">Revenue, EBIT, Net Profit, Expenses</p>
                <p className="text-purple-600 text-[10px] mt-1">Sheet names: "Income Statement", "P&L", "Profit and Loss"</p>
              </div>
              <div className="bg-white p-2 rounded border border-purple-100">
                <p className="font-bold text-purple-900 mb-1">💰 Balance Sheet</p>
                <p className="text-purple-700 text-[10px]">Assets, Liabilities, Equity</p>
                <p className="text-purple-600 text-[10px] mt-1">Sheet names: "Balance Sheet", "Balance", "BS"</p>
              </div>
              <div className="bg-white p-2 rounded border border-purple-100">
                <p className="font-bold text-purple-900 mb-1">💵 Cash Flow Statement</p>
                <p className="text-purple-700 text-[10px]">Operating, Investing, Financing</p>
                <p className="text-purple-600 text-[10px] mt-1">Sheet names: "Cash Flow", "Cashflow", "CF"</p>
              </div>
              <div className="bg-white p-2 rounded border border-purple-100">
                <p className="font-bold text-purple-900 mb-1">📈 Share/Unit Data</p>
                <p className="text-purple-700 text-[10px]">Share Price, EPS, Shares Outstanding</p>
                <p className="text-purple-600 text-[10px] mt-1">Sheet names: "Share Data", "Unit Data"</p>
              </div>
            </div>
            <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded">
              <p className="text-[10px] text-green-800">
                ✨ <strong>Auto-Calculations Enabled:</strong> The system will automatically calculate derived metrics like Gross Profit, Total Assets, Free Cash Flow, and all financial ratios when you upload your data!
              </p>
            </div>
          </div>

          <div className="mt-4 bg-blue-50 border border-blue-200 p-4 rounded">
            <h4 className="text-sm font-semibold text-blue-900 mb-2 flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              File Format Requirements
            </h4>
            <ul className="text-xs text-blue-800 space-y-1.5">
              <li>• <strong>File format:</strong> Excel file (.xlsx or .xls)</li>
              <li>• <strong>First row:</strong> Header with year labels (e.g., FY2012, FY2013, FY2014, etc.)</li>
              <li>• <strong>First column:</strong> Financial metric names (Revenue, Net profit, Equity, etc.)</li>
              <li>• <strong>Data cells:</strong> Numeric values for each metric and year</li>
              <li>• <strong>Multiple sheets:</strong> Upload all statements in one Excel file with separate sheets</li>
              <li>• <strong>Single sheet:</strong> Or use "Data Input" sheet with all metrics in one place</li>
            </ul>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              onClick={() => navigate('/dashboard/financial-statements')}
              className="px-4 py-3 text-sm bg-blue-600 text-white hover:bg-blue-700 transition-colors rounded font-medium"
            >
              📊 Enter by Statements
            </button>
            <button
              onClick={() => navigate('/dashboard/data-input')}
              className="px-4 py-3 text-sm bg-gray-600 text-white hover:bg-gray-700 transition-colors rounded font-medium"
            >
              📝 Simple Data Input
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadData;

