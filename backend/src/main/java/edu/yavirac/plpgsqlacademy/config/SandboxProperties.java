package edu.yavirac.plpgsqlacademy.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.sandbox")
public class SandboxProperties {
    private String url;
    private String adminUsername;
    private String adminPassword;
    private String runnerUsername;
    private String runnerPassword;
    private int statementTimeoutMs = 3000;
    private int lockTimeoutMs = 1000;
    private int maxRows = 200;
    private int maxNotices = 100;
    private int maxCodeLength = 16000;

    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }
    public String getAdminUsername() { return adminUsername; }
    public void setAdminUsername(String adminUsername) { this.adminUsername = adminUsername; }
    public String getAdminPassword() { return adminPassword; }
    public void setAdminPassword(String adminPassword) { this.adminPassword = adminPassword; }
    public String getRunnerUsername() { return runnerUsername; }
    public void setRunnerUsername(String runnerUsername) { this.runnerUsername = runnerUsername; }
    public String getRunnerPassword() { return runnerPassword; }
    public void setRunnerPassword(String runnerPassword) { this.runnerPassword = runnerPassword; }
    public int getStatementTimeoutMs() { return statementTimeoutMs; }
    public void setStatementTimeoutMs(int statementTimeoutMs) { this.statementTimeoutMs = statementTimeoutMs; }
    public int getLockTimeoutMs() { return lockTimeoutMs; }
    public void setLockTimeoutMs(int lockTimeoutMs) { this.lockTimeoutMs = lockTimeoutMs; }
    public int getMaxRows() { return maxRows; }
    public void setMaxRows(int maxRows) { this.maxRows = maxRows; }
    public int getMaxNotices() { return maxNotices; }
    public void setMaxNotices(int maxNotices) { this.maxNotices = maxNotices; }
    public int getMaxCodeLength() { return maxCodeLength; }
    public void setMaxCodeLength(int maxCodeLength) { this.maxCodeLength = maxCodeLength; }
}
