
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { useState } from 'react';
import { exportToPDF, exportToCSV } from '@/utils/pdfExport';
import { toast } from 'sonner';

interface G703DocumentProps {
  project: any;
  formData: any;
  sovItems: any[];
  companyInfo?: {
    name?: string;
    address?: string;
    phone?: string;
    email?: string;
  };
}

export function G703Document({ project, formData, sovItems, companyInfo }: G703DocumentProps) {
  const [breakdownLevel, setBreakdownLevel] = useState<'line-items' | 'category' | 'division'>('line-items');

  const calculateTotals = () => {
    const totalScheduledValue = sovItems.reduce((sum, item) => sum + (item.scheduledValue || 0), 0);
    const totalChangeOrders = sovItems.reduce((sum, item) => sum + (item.changeOrders || 0), 0);
    const contingencyValue = project?.contingency_value || 0;
    const totalContract = totalScheduledValue + totalChangeOrders + contingencyValue;
    const totalFromPrevious = sovItems.reduce((sum, item) => sum + (item.previousApplications || 0), 0);
    const totalThisPeriod = sovItems.reduce((sum, item) => sum + (item.thisPeriod || 0), 0);
    const totalMaterials = sovItems.reduce((sum, item) => sum + (item.materialsStored || 0), 0);
    const totalCompleted = sovItems.reduce((sum, item) => sum + (item.totalCompletedAndStored || 0), 0);
    const balanceToFinish = totalContract - totalCompleted;
    const totalRetainage = totalCompleted * (formData.retainagePercentage / 100);

    return {
      totalScheduledValue,
      totalChangeOrders,
      totalContract,
      totalFromPrevious,
      totalThisPeriod,
      totalMaterials,
      totalCompleted,
      balanceToFinish,
      totalRetainage,
      contingencyValue,
      percentComplete: totalContract > 0 ? (totalCompleted / totalContract) * 100 : 0
    };
  };

  const getDivisionFromCategory = (category: string): string => {
    if (!category) return 'Other';
    const categoryLower = category.toLowerCase();
    
    if (categoryLower.includes('site') || categoryLower.includes('earthwork') || categoryLower.includes('concrete') || categoryLower.includes('foundation') || categoryLower.includes('excavation')) {
      return 'Site';
    } else if (categoryLower.includes('building') || categoryLower.includes('structure') || categoryLower.includes('frame') || categoryLower.includes('wall') || categoryLower.includes('roof')) {
      return 'Building';
    } else if (categoryLower.includes('general') || categoryLower.includes('mobilization') || categoryLower.includes('temp') || categoryLower.includes('overhead')) {
      return 'General';
    }
    return 'Other';
  };

  const getDisplayItems = () => {
    switch (breakdownLevel) {
      case 'line-items':
        return sovItems.filter(item => item.description?.trim() || (item.scheduledValue > 0)).map(item => ({
          ...item,
          displayDescription: item.subcategory || item.description
        }));
      
      case 'category':
        const categoryGroups = sovItems.reduce((acc, item, index) => {
          const category = item.category || 'Other';
          if (!acc[category]) {
            acc[category] = {
              itemNumber: `${Object.keys(acc).length + 1}`,
              displayDescription: category,
              scheduledValue: 0,
              changeOrders: 0,
              previousApplications: 0,
              thisPeriod: 0,
              materialsStored: 0,
              totalCompletedAndStored: 0
            };
          }
          acc[category].scheduledValue += item.scheduledValue || 0;
          acc[category].changeOrders += item.changeOrders || 0;
          acc[category].previousApplications += item.previousApplications || 0;
          acc[category].thisPeriod += item.thisPeriod || 0;
          acc[category].materialsStored += item.materialsStored || 0;
          acc[category].totalCompletedAndStored += item.totalCompletedAndStored || 0;
          return acc;
        }, {} as Record<string, any>);
        return Object.values(categoryGroups);
      
      case 'division':
        const divisionGroups = sovItems.reduce((acc, item) => {
          const division = getDivisionFromCategory(item.category);
          if (!acc[division]) {
            acc[division] = {
              itemNumber: `${Object.keys(acc).length + 1}`,
              displayDescription: `${division} Work`,
              scheduledValue: 0,
              changeOrders: 0,
              previousApplications: 0,
              thisPeriod: 0,
              materialsStored: 0,
              totalCompletedAndStored: 0
            };
          }
          acc[division].scheduledValue += item.scheduledValue || 0;
          acc[division].changeOrders += item.changeOrders || 0;
          acc[division].previousApplications += item.previousApplications || 0;
          acc[division].thisPeriod += item.thisPeriod || 0;
          acc[division].materialsStored += item.materialsStored || 0;
          acc[division].totalCompletedAndStored += item.totalCompletedAndStored || 0;
          return acc;
        }, {} as Record<string, any>);
        return Object.values(divisionGroups);
      
      default:
        return sovItems;
    }
  };

  const displayItems = getDisplayItems();
  const totals = calculateTotals();

  const handleExportPDF = async () => {
    try {
      await exportToPDF('g703-document', `G703-${project.name}-App-${formData.applicationNumber}.pdf`);
      toast.success('G703 exported to PDF successfully');
    } catch (error) {
      console.error('Error exporting G703 PDF:', error);
      toast.error('Failed to export G703 PDF');
    }
  };

  const handleExportCSV = () => {
    try {
      const exportData = displayItems.map(item => ({
        'Item #': item.itemNumber,
        'Description': item.displayDescription,
        'Scheduled Value': item.scheduledValue,
        'Change Orders': item.changeOrders,
        'Total Contract': (item.scheduledValue || 0) + (item.changeOrders || 0),
        'From Previous': item.previousApplications,
        'This Period': item.thisPeriod,
        'Materials Stored': item.materialsStored,
        'Total Complete': item.totalCompletedAndStored,
        '% Complete': ((item.totalCompletedAndStored || 0) / ((item.scheduledValue || 0) + (item.changeOrders || 0)) * 100).toFixed(2) + '%'
      }));

      exportToCSV({
        title: 'G703 Continuation Sheet',
        data: exportData
      });
      toast.success('G703 exported to CSV successfully');
    } catch (error) {
      console.error('Error exporting G703 CSV:', error);
      toast.error('Failed to export G703 CSV');
    }
  };

  return (
    <div className="space-y-4">
      {/* Controls */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle>G703 Display Options</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="space-y-2">
              <Label htmlFor="breakdown-level">Breakdown Level</Label>
              <Select value={breakdownLevel} onValueChange={(value: 'line-items' | 'category' | 'division') => setBreakdownLevel(value)}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Select breakdown level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="line-items">Line Items (Detailed)</SelectItem>
                  <SelectItem value="category">Category Breakdown</SelectItem>
                  <SelectItem value="division">Division Breakdown</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 ml-auto">
              <Button variant="outline" size="sm" onClick={handleExportCSV}>
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportPDF}>
                <Download className="w-4 h-4 mr-2" />
                Export PDF
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* G703 Document */}
      <div id="g703-document" className="bg-white mx-auto text-black print:shadow-none" style={{ width: '8.5in', minHeight: '11in', fontSize: '10px', lineHeight: '1.2', padding: '0.5in' }}>
        {/* Header */}
        <div className="text-center mb-4">
          <div className="grid grid-cols-3 items-center gap-4">
            <div className="text-left"></div>
            <div className="text-center">
              <h1 className="text-lg font-bold mb-1">CONTINUATION SHEET</h1>
              <p className="text-sm font-medium">AIA DOCUMENT G703™</p>
              <p className="text-xs">APPLICATION AND CERTIFICATE FOR PAYMENT</p>
            </div>
            <div className="text-right text-xs">
              <div className="mb-1">APPLICATION NUMBER: {formData.applicationNumber}</div>
              <div>PERIOD TO: {new Date(formData.periodTo).toLocaleDateString()}</div>
            </div>
          </div>
        </div>

        {/* Company Information */}
        <div className="grid grid-cols-2 gap-4 mb-4 text-xs">
          <div className="border border-black p-2">
            <div className="font-bold mb-1">FROM:</div>
            <div>{companyInfo?.name || 'RBF Construction, Inc.'}</div>
            <div>{companyInfo?.address || '1411 W. Hill Rd, Flint, MI 48507'}</div>
            <div>810-938-8498</div>
          </div>
          <div className="border border-black p-2">
            <div className="font-bold mb-1">TO:</div>
            <div>{project.client || 'Client Name'}</div>
            <div>{project.address || 'Project Address'}</div>
            <div className="font-bold mt-2">PROJECT: {project.name}</div>
          </div>
        </div>

        {/* SOV Table */}
        <div className="border border-black">
          <table className="w-full border-collapse text-xs">
            <thead>
              {/* Header rows */}
              <tr className="text-center font-bold">
                <th className="p-1" colSpan={5}></th>
                {/* As on the AIA form: WORK COMPLETED spans only "from previous application" and "this period". */}
                <th className="border-l border-r border-black p-1" colSpan={2}>WORK COMPLETED</th>
                <th className="p-1" colSpan={5}></th>
              </tr>
              <tr className="bg-gray-100 text-center font-bold border-t border-black">
                <th className="border-l border-r border-b border-black p-1" style={{ width: '6%' }}>A</th>
                <th className="border-r border-b border-black p-1" style={{ width: '22%' }}>B</th>
                <th className="border-r border-b border-black p-1" style={{ width: '8%' }}>C</th>
                <th className="border-r border-b border-black p-1" style={{ width: '8%' }}>D</th>
                <th className="border-r border-b border-black p-1" style={{ width: '8%' }}>E</th>
                <th className="border-r border-b border-black p-1" style={{ width: '8%' }}>F</th>
                <th className="border-r border-b border-black p-1" style={{ width: '8%' }}>G</th>
                <th className="border-r border-b border-black p-1" style={{ width: '8%' }}>H</th>
                <th className="border-r border-b border-black p-1" style={{ width: '8%' }}>I</th>
                <th className="border-r border-b border-black p-1" style={{ width: '6%' }}>J</th>
                <th className="border-r border-b border-black p-1" style={{ width: '8%' }}>K</th>
                <th className="border-r border-b border-black p-1" style={{ width: '8%' }}>L</th>
              </tr>
              <tr className="bg-gray-100 text-center text-xs">
                <th className="border-l border-r border-b border-black p-1 h-12 align-bottom">ITEM<br />NO.</th>
                <th className="border-r border-b border-black p-1 h-12 align-bottom">DESCRIPTION OF WORK</th>
                <th className="border-r border-b border-black p-1 h-12 align-bottom">SCHEDULED<br />VALUE</th>
                <th className="border-r border-b border-black p-1 h-12 align-bottom">CHANGE<br />ORDERS</th>
                <th className="border-r border-b border-black p-1 h-12 align-bottom">TOTAL<br />CONTRACT</th>
                <th className="border-r border-b border-black p-1 h-12 align-bottom">FROM<br />PREVIOUS<br />APPLICATION</th>
                <th className="border-r border-b border-black p-1 h-12 align-bottom">THIS PERIOD</th>
                <th className="border-r border-b border-black p-1 h-12 align-bottom">MATERIALS<br />PRESENTLY<br />STORED</th>
                <th className="border-r border-b border-black p-1 h-12 align-bottom">TOTAL<br />COMPLETED<br />AND STORED TO DATE</th>
                <th className="border-r border-b border-black p-1 h-12 align-bottom">%<br />COMPLETE</th>
                <th className="border-r border-b border-black p-1 h-12 align-bottom">BALANCE TO<br />FINISH</th>
                <th className="border-r border-b border-black p-1 h-12 align-bottom">RETAINAGE</th>
              </tr>
            </thead>
            <tbody>
              {displayItems.map((item, index) => {
                const totalContract = (item.scheduledValue || 0) + (item.changeOrders || 0);
                const totalCompleted = (item.previousApplications || 0) + (item.thisPeriod || 0) + (item.materialsStored || 0);
                const percentComplete = totalContract > 0 ? ((totalCompleted / totalContract) * 100) : 0;
                const balanceToFinish = totalContract - totalCompleted;
                const retainage = totalCompleted * (formData.retainagePercentage / 100);
                
                return (
                  <tr key={item.id || index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="border-l border-r border-black p-1 text-center text-xs">{item.itemNumber}</td>
                    <td className="border-r border-black p-1 text-xs" style={{ wordWrap: 'break-word', maxWidth: '200px' }}>{item.displayDescription}</td>
                    <td className="border-r border-black p-1 text-right text-xs">${(item.scheduledValue || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td className="border-r border-black p-1 text-right text-xs">${(item.changeOrders || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td className="border-r border-black p-1 text-right text-xs">${totalContract.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td className="border-r border-black p-1 text-right text-xs">${(item.previousApplications || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td className="border-r border-black p-1 text-right text-xs">${(item.thisPeriod || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td className="border-r border-black p-1 text-right text-xs">${(item.materialsStored || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td className="border-r border-black p-1 text-right text-xs">${totalCompleted.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td className="border-r border-black p-1 text-right text-xs">{percentComplete.toFixed(2)}%</td>
                    <td className="border-r border-black p-1 text-right text-xs">${balanceToFinish.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td className="border-r p-1 text-right text-xs">${retainage.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                  </tr>
                );
              })}
              
              {/* Contingency Row if needed */}
              {totals.contingencyValue > 0 && (
                <tr className="bg-blue-50">
                  <td className="border-l border-r border-black p-1 text-center text-xs">C</td>
                  <td className="border-r border-black p-1 text-xs">Contingency</td>
                  <td className="border-r border-black p-1 text-right text-xs">${totals.contingencyValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                  <td className="border-r border-black p-1 text-right text-xs">$0.00</td>
                  <td className="border-r border-black p-1 text-right text-xs">${totals.contingencyValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                  <td className="border-r border-black p-1 text-right text-xs">$0.00</td>
                  <td className="border-r border-black p-1 text-right text-xs">$0.00</td>
                  <td className="border-r border-black p-1 text-right text-xs">$0.00</td>
                  <td className="border-r border-black p-1 text-right text-xs">$0.00</td>
                  <td className="border-r border-black p-1 text-right text-xs">0.00%</td>
                  <td className="border-r border-black p-1 text-right text-xs">${totals.contingencyValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                  <td className="border-r p-1 text-right text-xs">$0.00</td>
                </tr>
              )}
              
              {/* Totals Row */}
              <tr className="bg-gray-200 font-bold">
                <td className="border-l border-r border-black p-1 text-center text-xs" colSpan={2}>GRAND TOTALS</td>
                <td className="border-r border-black p-1 text-right text-xs">${totals.totalScheduledValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                <td className="border-r border-black p-1 text-right text-xs">${totals.totalChangeOrders.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                <td className="border-r border-black p-1 text-right text-xs">${totals.totalContract.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                <td className="border-r border-black p-1 text-right text-xs">${totals.totalFromPrevious.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                <td className="border-r border-black p-1 text-right text-xs">${totals.totalThisPeriod.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                <td className="border-r border-black p-1 text-right text-xs">${totals.totalMaterials.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                <td className="border-r border-black p-1 text-right text-xs">${totals.totalCompleted.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                <td className="border-r border-black p-1 text-right text-xs">{totals.percentComplete.toFixed(2)}%</td>
                <td className="border-r border-black p-1 text-right text-xs">${totals.balanceToFinish.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                <td className="border-r p-1 text-right text-xs">${totals.totalRetainage.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
