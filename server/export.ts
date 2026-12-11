import { Parser } from 'json2csv';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export interface AuditLogExport {
  id: number;
  adminId: number;
  adminName: string | null;
  adminEmail: string | null;
  action: string;
  targetType: string;
  targetId: number;
  targetName: string | null;
  status: string;
  createdAt: Date;
  ipAddress: string | null;
}

/**
 * Export audit logs to CSV format
 */
export async function exportAuditLogsToCSV(logs: AuditLogExport[]): Promise<string> {
  try {
    const fields = [
      'id',
      'createdAt',
      'adminName',
      'adminEmail',
      'action',
      'targetType',
      'targetId',
      'targetName',
      'status',
      'ipAddress',
    ];

    const data = logs.map((log) => ({
      id: log.id,
      createdAt: format(new Date(log.createdAt), 'dd/MM/yyyy HH:mm:ss', { locale: ptBR }),
      adminName: log.adminName || '-',
      adminEmail: log.adminEmail || '-',
      action: log.action,
      targetType: log.targetType,
      targetId: log.targetId,
      targetName: log.targetName || '-',
      status: log.status,
      ipAddress: log.ipAddress || '-',
    }));

    const parser = new Parser({ fields });
    const csv = parser.parse(data);
    return csv;
  } catch (error) {
    console.error('[Export] Failed to export to CSV:', error);
    throw error;
  }
}

/**
 * Export audit logs to HTML format (can be converted to PDF by browser)
 */
export function exportAuditLogsToHTML(logs: AuditLogExport[]): string {
  const successCount = logs.filter((l) => l.status === 'success').length;
  const failedCount = logs.filter((l) => l.status === 'failed').length;

  const timestamp = format(new Date(), 'dd/MM/yyyy HH:mm:ss', { locale: ptBR });

  let html = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Logs de Auditoria</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      margin: 20px;
      color: #333;
    }
    h1 {
      text-align: center;
      color: #1a1a1a;
    }
    .header {
      text-align: center;
      margin-bottom: 20px;
      font-size: 12px;
      color: #666;
    }
    .summary {
      background-color: #f5f5f5;
      padding: 15px;
      margin-bottom: 20px;
      border-radius: 5px;
    }
    .summary p {
      margin: 5px 0;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 20px;
    }
    th {
      background-color: #2c3e50;
      color: white;
      padding: 12px;
      text-align: left;
      font-weight: bold;
    }
    td {
      padding: 10px 12px;
      border-bottom: 1px solid #ddd;
    }
    tr:nth-child(even) {
      background-color: #f9f9f9;
    }
    tr:hover {
      background-color: #f0f0f0;
    }
    .status-success {
      color: #27ae60;
      font-weight: bold;
    }
    .status-failed {
      color: #e74c3c;
      font-weight: bold;
    }
    .footer {
      margin-top: 30px;
      text-align: center;
      font-size: 11px;
      color: #999;
      border-top: 1px solid #ddd;
      padding-top: 15px;
    }
    @media print {
      body { margin: 0; }
      table { page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <h1>Logs de Auditoria</h1>
  <div class="header">Gerado em ${timestamp}</div>
  
  <div class="summary">
    <p><strong>Resumo:</strong></p>
    <p>Total de Ações: ${logs.length}</p>
    <p>Ações Bem-Sucedidas: ${successCount}</p>
    <p>Ações Falhadas: ${failedCount}</p>
  </div>

  <table>
    <thead>
      <tr>
        <th>Data/Hora</th>
        <th>Admin</th>
        <th>Ação</th>
        <th>Alvo</th>
        <th>Status</th>
        <th>IP</th>
      </tr>
    </thead>
    <tbody>
`;

  logs.forEach((log) => {
    const dateStr = format(new Date(log.createdAt), 'dd/MM/yyyy HH:mm:ss', { locale: ptBR });
    const statusClass = log.status === 'success' ? 'status-success' : 'status-failed';
    const targetName = log.targetName || `ID:${log.targetId}`;

    html += `
      <tr>
        <td>${dateStr}</td>
        <td>
          <div>${log.adminName || '-'}</div>
          <div style="font-size: 11px; color: #666;">${log.adminEmail || '-'}</div>
        </td>
        <td>${log.action}</td>
        <td>
          <div>${log.targetType}</div>
          <div style="font-size: 11px; color: #666;">${targetName}</div>
        </td>
        <td><span class="${statusClass}">${log.status}</span></td>
        <td>${log.ipAddress || '-'}</td>
      </tr>
    `;
  });

  html += `
    </tbody>
  </table>

  <div class="footer">
    <p>Este documento foi gerado automaticamente pelo sistema de auditoria da PropScale.</p>
  </div>
</body>
</html>
  `;

  return html;
}

/**
 * Generate filename for export
 */
export function generateExportFilename(format: 'csv' | 'pdf' | 'html'): string {
  const timestamp = new Date().toISOString().slice(0, 10);
  return `audit-logs-${timestamp}.${format}`;
}
