import { NextRequest, NextResponse } from 'next/server';
import { mapAuthErrorToStatus } from '@/lib/rbac';
import { handleAdminSettingsGetRequest, handleAdminSettingsPutRequest } from '@/lib/admin/settings/settings-handlers';

export { handleAdminSettingsGetRequest, handleAdminSettingsPutRequest } from '@/lib/admin/settings/settings-handlers';

// GET /api/admin/settings
export async function GET() {
  try {
    const result = await handleAdminSettingsGetRequest();
    return NextResponse.json(result.body, { status: result.status });
  } catch (error: unknown) {
    console.error('Get settings error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    const status = mapAuthErrorToStatus(message);
    return NextResponse.json(
      { success: false, error: status === 500 ? 'Internal server error' : message },
      { status },
    );
  }
}

// PUT /api/admin/settings
export async function PUT(request: NextRequest) {
  try {
    const result = await handleAdminSettingsPutRequest(request);
    return NextResponse.json(result.body, { status: result.status });
  } catch (error: unknown) {
    console.error('Update settings error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    const status = mapAuthErrorToStatus(message);
    return NextResponse.json(
      { success: false, error: status === 500 ? 'Internal server error' : message },
      { status },
    );
  }
}



