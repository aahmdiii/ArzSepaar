import { DataGrid } from '@mui/x-data-grid';
import { Box, Pagination, Skeleton } from '@mui/material';
import React, { FC, useState } from 'react';
import { ZionColor } from '@mui/material/styles/createPalette';
import Typography from '@mui/material/Typography';

type TableProps = {
  columns: any[];
  data: any;
  goTo: (page: number) => void;
  isPending: boolean;
}
const ZionTable: FC<TableProps> = ({columns, data, goTo, isPending }) => {

  const [page, setPage] = useState(1);
  const handleChangePage = (_event: React.ChangeEvent<unknown>, newPage: number) => {
    goTo(newPage - 1);
    setPage(newPage);
  };

  if (isPending) {
    return (
      <Box border="1px solid" borderColor={(theme) => (theme.palette.secondary as ZionColor)['800']}
           borderRadius="0 0 8px 8px" sx={{translate: '0 -7px'}}>
        {[...Array(10)].map((_, index) => (
          <Box key={index} sx={{ display: 'flex' }}>
            {columns.map((column, columnIndex) => (
              <Box key={columnIndex} sx={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                <Skeleton width="95%"  animation="wave" />
              </Box>
            ))}
          </Box>
        ))}
      </Box>
    );
  }

  if (!isPending && (!data || data.results.length === 0)) {
    return (
      <Box border="1px solid" borderColor={(theme) => (theme.palette.secondary as ZionColor)['800']}
           borderRadius="0 0 8px 8px" sx={{translate: '0 -7px'}}>
        <Box sx={{ display: 'flex', justifyContent: 'left', padding:"20px" }}>
          <Typography
            variant="xMedium"
            color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
          >
            No data here yet
          </Typography>
        </Box>
      </Box>
    );
  }

  const nonSortableColumns = columns.map(column => ({ ...column, sortable: false }));
  return (
    <>
      <Box sx={{ overflowY: 'hidden', height: 'auto', translate: '0 -7px'}}>
        <DataGrid
          rows={data.results}
          loading={isPending}
          rowCount={data?.count}
          rowSelection={false}
          autoPageSize={true}
          pageSizeOptions={[]}
          paginationMode="server"
          disableColumnMenu
          columns={nonSortableColumns}
          rowHeight={60}
          disableColumnSelector
          hideFooterPagination
          hideFooter
        />
      </Box>
      <Pagination
        size="small"
        shape="rounded"
        showFirstButton
        showLastButton
        count={Math.ceil(data?.count / 10)}
        page={page}
        onChange={handleChangePage}
      />
    </>
  );
}

export default ZionTable;
