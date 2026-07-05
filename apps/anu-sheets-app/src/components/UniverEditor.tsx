import { useState, useEffect } from 'react';
// import { Workbook } from '@fortune-sheet/react';
// import '@fortune-sheet/react/dist/index.css';

export const UniverEditor = ({ sheetId }: { sheetId: string }) => {
  const [data, setData] = useState([
    {
      name: 'Sheet1',
      celldata: [],
    },
  ]);

  useEffect(() => {
    fetch(`/api/v1/spreadsheet/${sheetId}`)
      .then(res => res.json())
      .then(fetchedData => {
        if (Array.isArray(fetchedData) && fetchedData.length > 0) {
          setData(fetchedData);
        } else {
          setData([
            {
              name: 'Sheet1',
              celldata: [],
            },
          ]);
        }
      })
      .catch(console.error);
  }, [sheetId]);

  useEffect(() => {
    const handler = setTimeout(() => {
      fetch(`/api/v1/spreadsheet/${sheetId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).catch(console.error);
    }, 1000);
    return () => clearTimeout(handler);
  }, [data, sheetId]);

  return (
    <div className="w-full h-full relative overflow-hidden flex items-center justify-center bg-[#1c1f2a]">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-on-surface-variant font-medium">Spreadsheet Engine Loading...</p>
        <p className="text-xs text-slate-500 mt-2">Initializing Workbook {sheetId}</p>
      </div>
      {/* <Workbook 
        data={data} 
        onChange={setData}
      /> */}
    </div>
  );
};
