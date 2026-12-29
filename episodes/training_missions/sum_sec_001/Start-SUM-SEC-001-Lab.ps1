$ErrorActionPreference = 'Stop'
$HostName = '100.65.9.94' # NXCore-Mini Tailscale address
$SshUser = 'sumsec-tunnel' # Dedicated restricted account; do not substitute glyph/admin
$LocalPort = 18790
$RemotePort = 18790

$ssh = Get-Command ssh.exe -ErrorAction SilentlyContinue
if (-not $ssh) { throw 'OpenSSH Client (ssh.exe) is not installed.' }

$probe = Test-NetConnection -ComputerName 127.0.0.1 -Port $LocalPort -WarningAction SilentlyContinue
if ($probe.TcpTestSucceeded) {
    Write-Host "A listener already exists on localhost:$LocalPort. Verify it is your approved SUM-SEC-001 tunnel before proceeding." -ForegroundColor Green
    exit 0
}

Write-Host 'SUM-SEC-001 private lab tunnel' -ForegroundColor Cyan
Write-Host "Target: $SshUser@$HostName"
Write-Host 'The dedicated restricted SSH account and your learner SSH key must be provisioned by the instructor before this will connect.'
Write-Host 'Verify the NXCore-Mini SSH host-key fingerprint with the instructor before accepting a first-time host key.'
Write-Host 'Do not disable host-key verification and do not use an administrator account.'

$args = @(
    '-o', 'ExitOnForwardFailure=yes',
    '-o', 'ServerAliveInterval=30',
    '-o', 'ServerAliveCountMax=3',
    '-N',
    '-L', "${LocalPort}:127.0.0.1:${RemotePort}",
    "${SshUser}@${HostName}"
)
Start-Process -FilePath $ssh.Source -ArgumentList $args
Start-Sleep -Seconds 2
$probe = Test-NetConnection -ComputerName 127.0.0.1 -Port $LocalPort -WarningAction SilentlyContinue
if ($probe.TcpTestSucceeded) {
    Write-Host "Tunnel ready: http://127.0.0.1:$LocalPort/" -ForegroundColor Green
} else {
    Write-Warning 'Tunnel not established. Check the SSH window for account, key, or host-key errors.'
}
