package com.anunextgen.mail.repository;

import com.anunextgen.mail.entity.MailMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MailMessageRepository extends JpaRepository<MailMessage, Long> {
    List<MailMessage> findAllByToEmailAndFolderOrderByReceivedAtDesc(String toEmail, String folder);
    List<MailMessage> findAllByFromEmailAndFolderOrderByReceivedAtDesc(String fromEmail, String folder);
}
